import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireOrganizationMember } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateListingTransition } from "@/lib/services/statemachine.service";
import { AppError, ConflictError, NotFoundError } from "@/lib/errors";
import { ListingStatus, FeatureTier } from "@prisma/client";

const createListingSchema = z.object({
  vehicleId: z.string().uuid(),
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.number().positive(),
  currency: z.string().default("NGN"),
  featureTier: z.nativeEnum(FeatureTier).default(FeatureTier.STANDARD),
  organizationId: z.string().uuid().optional(),
  media: z
    .array(
      z.object({
        cloudinaryId: z.string(),
        url: z.string().url(),
        thumbnailUrl: z.string().url().optional(),
        mediaType: z.string().default("IMAGE"),
        assetClassification: z.string().default("EXTERIOR"),
        displayOrder: z.number().default(0),
        isPrimary: z.boolean().default(false),
      })
    )
    .optional(),
});

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  status: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  make: z.string().optional(),
  bodyStyle: z.string().optional(),
  organizationId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, createListingSchema);

    if (body.organizationId) {
      await requireOrganizationMember(req, body.organizationId);
    }

    // Check vehicle existence & existing active listing constraint
    const vehicle = await prisma.vehicleMaster.findUnique({
      where: { id: body.vehicleId },
      include: { listing: true },
    });

    if (!vehicle) {
      throw new NotFoundError(`Vehicle '${body.vehicleId}' not found`);
    }

    if (vehicle.listing && vehicle.listing.listingStatus !== ListingStatus.ARCHIVED) {
      throw new ConflictError(
        `Vehicle already has an active listing (${vehicle.listing.id}) in status ${vehicle.listing.listingStatus}`
      );
    }

    const listing = await prisma.$transaction(async (tx) => {
      const newListing = await tx.vehicleListing.create({
        data: {
          vehicleId: body.vehicleId,
          sellerUserId: user.id,
          organizationId: body.organizationId || null,
          title: body.title,
          description: body.description,
          price: body.price,
          currency: body.currency,
          featureTier: body.featureTier,
          listingStatus: ListingStatus.DRAFT,
        },
      });

      if (body.media && body.media.length > 0) {
        await tx.vehicleMedia.createMany({
          data: body.media.map((m) => ({
            listingId: newListing.id,
            ...m,
          })),
        });
      }

      return newListing;
    });

    await recordBusinessEvent({
      eventName: "VehicleListingCreated",
      entityType: "VehicleListing",
      entityId: listing.id,
      actorUserId: user.id,
      payloadJson: { title: listing.title, price: listing.price },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "LISTING_CREATED",
      resourceType: "VehicleListing",
      resourceId: listing.id,
      ipAddress,
      userAgent,
      newValueJson: { title: listing.title, price: listing.price },
    });

    return successResponse({ listing }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create vehicle listing", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const params = validateQueryParams(req.url, querySchema);
    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "20", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) {
      where.listingStatus = params.status as ListingStatus;
    } else {
      // Default public discovery query shows PUBLISHED or RESERVED listings
      where.listingStatus = { in: [ListingStatus.PUBLISHED, ListingStatus.RESERVED] };
    }

    if (params.minPrice || params.maxPrice) {
      where.price = {};
      if (params.minPrice) where.price.gte = parseFloat(params.minPrice);
      if (params.maxPrice) where.price.lte = parseFloat(params.maxPrice);
    }

    if (params.make || params.bodyStyle) {
      where.vehicle = {};
      if (params.make) where.vehicle.make = { equals: params.make, mode: "insensitive" };
      if (params.bodyStyle) where.vehicle.bodyStyle = params.bodyStyle;
    }

    if (params.organizationId) {
      where.organizationId = params.organizationId;
    }

    const [listings, total] = await Promise.all([
      prisma.vehicleListing.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          currency: true,
          listingStatus: true,
          featureTier: true,
          publishedAt: true,
          createdAt: true,
          vehicle: {
            select: {
              id: true,
              make: true,
              model: true,
              year: true,
              trim: true,
              bodyStyle: true,
              fuelType: true,
              transmission: true,
              mileage: true,
              exteriorColor: true,
            },
          },
          media: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true, thumbnailUrl: true },
          },
          inspectionReport: {
            select: { score: true, certifiedAt: true },
          },
        },
        orderBy: [{ featureTier: "desc" }, { createdAt: "desc" }],
      }),
      prisma.vehicleListing.count({ where }),
    ]);

    return successResponse({ listings }, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch listings", "SERVER_ERROR", 500);
  }
}
