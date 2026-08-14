import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { OfferStatus, ListingStatus } from "@prisma/client";

const submitOfferSchema = z.object({
  listingId: z.string().uuid(),
  offeredAmount: z.number().positive(),
  notes: z.string().optional(),
});

const querySchema = z.object({
  listingId: z.string().uuid().optional(),
  status: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, submitOfferSchema);

    const listing = await prisma.vehicleListing.findUnique({
      where: { id: body.listingId },
    });

    if (!listing) {
      throw new NotFoundError("Listing not found");
    }

    if (listing.listingStatus !== ListingStatus.PUBLISHED) {
      throw new AppError("Offers can only be placed on PUBLISHED listings", "INVALID_LISTING_STATE", 400);
    }

    if (listing.sellerUserId === user.id) {
      throw new ForbiddenError("Sellers cannot place offers on their own vehicle listing");
    }

    const offer = await prisma.offer.create({
      data: {
        listingId: body.listingId,
        buyerUserId: user.id,
        currentPrice: body.offeredAmount,
        currency: listing.currency,
        offerStatus: OfferStatus.PENDING,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48-hour expiration
      },
    });

    await recordBusinessEvent({
      eventName: "OfferSubmitted",
      entityType: "Offer",
      entityId: offer.id,
      actorUserId: user.id,
      payloadJson: { listingId: body.listingId, offeredAmount: body.offeredAmount },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "OFFER_SUBMITTED",
      resourceType: "Offer",
      resourceId: offer.id,
      ipAddress,
      userAgent,
      newValueJson: { offeredAmount: body.offeredAmount },
    });

    return successResponse({ offer }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to submit offer", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const params = validateQueryParams(req.url, querySchema);

    const where: any = {};
    if (params.listingId) where.listingId = params.listingId;
    if (params.status) where.offerStatus = params.status as OfferStatus;

    // Filter to user's offers or offers on listings owned by user's seller account
    if (!["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole)) {
      where.OR = [
        { buyerUserId: user.id },
        { listing: { sellerUserId: user.id } },
      ];
    }

    const offers = await prisma.offer.findMany({
      where,
      include: {
        listing: {
          select: { id: true, title: true, price: true, listingStatus: true },
        },
        buyerUser: {
          select: { id: true, email: true, profile: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ offers });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch offers", "SERVER_ERROR", 500);
  }
}
