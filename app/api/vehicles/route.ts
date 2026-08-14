import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireOrganizationMember } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError, ConflictError } from "@/lib/errors";

const createVehicleSchema = z.object({
  vin: z.string().optional(),
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  trim: z.string().optional(),
  bodyStyle: z.string().min(1),
  fuelType: z.string().min(1),
  transmission: z.string().min(1),
  driveType: z.string().optional(),
  engineSize: z.string().optional(),
  mileage: z.number().int().min(0),
  exteriorColor: z.string().min(1),
  interiorColor: z.string().min(1),
  category: z.string().default("PASSENGER_CAR"),
  categoryAttributes: z.record(z.string(), z.any()).optional(),
  organizationId: z.string().uuid().optional(),
});

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  bodyStyle: z.string().optional(),
  organizationId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, createVehicleSchema);

    if (body.organizationId) {
      await requireOrganizationMember(req, body.organizationId);
    }

    if (body.vin) {
      const existingVin = await prisma.vehicleMaster.findUnique({
        where: { vin: body.vin },
      });
      if (existingVin) {
        throw new ConflictError(`Vehicle with VIN '${body.vin}' is already registered in the system`);
      }
    }

    const vehicle = await prisma.$transaction(async (tx) => {
      const newVehicle = await tx.vehicleMaster.create({
        data: {
          vin: body.vin || null,
          make: body.make,
          model: body.model,
          year: body.year,
          trim: body.trim || null,
          bodyStyle: body.bodyStyle,
          fuelType: body.fuelType,
          transmission: body.transmission,
          driveType: body.driveType || null,
          engineSize: body.engineSize || null,
          mileage: body.mileage,
          exteriorColor: body.exteriorColor,
          interiorColor: body.interiorColor,
        },
      });

      // Flexible category attributes JSON
      await tx.vehicleCategoryAttr.create({
        data: {
          vehicleId: newVehicle.id,
          category: body.category,
          attributesJson: body.categoryAttributes || {},
        },
      });

      // Create ownership record
      await tx.vehicleOwnership.create({
        data: {
          vehicleId: newVehicle.id,
          legalOwnerUserId: user.id,
          sellerOrganizationId: body.organizationId || null,
          ownershipType: body.organizationId ? "DEALERSHIP" : "INDIVIDUAL",
        },
      });

      return newVehicle;
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "VEHICLE_CREATED",
      resourceType: "VehicleMaster",
      resourceId: vehicle.id,
      ipAddress,
      userAgent,
      newValueJson: { make: vehicle.make, model: vehicle.model, year: vehicle.year, vin: vehicle.vin },
    });

    return successResponse({ vehicle }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create vehicle record", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const params = validateQueryParams(req.url, querySchema);
    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "20", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.make) where.make = { equals: params.make, mode: "insensitive" };
    if (params.model) where.model = { equals: params.model, mode: "insensitive" };
    if (params.bodyStyle) where.bodyStyle = params.bodyStyle;
    if (params.organizationId) {
      where.ownership = { sellerOrganizationId: params.organizationId };
    }

    const [vehicles, total] = await Promise.all([
      prisma.vehicleMaster.findMany({
        where,
        skip,
        take: limit,
        include: {
          categoryAttrs: true,
          ownership: true,
          listing: {
            select: {
              id: true,
              price: true,
              listingStatus: true,
              title: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.vehicleMaster.count({ where }),
    ]);

    return successResponse(vehicles, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch vehicles", "SERVER_ERROR", 500);
  }
}
