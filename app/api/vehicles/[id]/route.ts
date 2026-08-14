import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";

const updateVehicleSchema = z.object({
  mileage: z.number().int().min(0).optional(),
  exteriorColor: z.string().optional(),
  interiorColor: z.string().optional(),
  trim: z.string().optional(),
  categoryAttributes: z.record(z.string(), z.any()).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const vehicle = await prisma.vehicleMaster.findUnique({
      where: { id },
      include: {
        categoryAttrs: true,
        ownership: true,
        listing: {
          include: {
            media: true,
            inspectionReport: true,
          },
        },
      },
    });

    if (!vehicle) {
      throw new NotFoundError(`Vehicle with ID '${id}' not found`);
    }

    return successResponse({ vehicle });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch vehicle", "SERVER_ERROR", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateVehicleSchema);

    const vehicle = await prisma.vehicleMaster.findUnique({
      where: { id },
      include: { ownership: true },
    });

    if (!vehicle) {
      throw new NotFoundError(`Vehicle with ID '${id}' not found`);
    }

    // Verify ownership or platform admin role
    const isOwner =
      vehicle.ownership?.legalOwnerUserId === user.id ||
      user.globalRole === "SUPER_ADMIN" ||
      user.globalRole === "PLATFORM_ADMIN";

    if (!isOwner) {
      throw new ForbiddenError("You are not authorized to modify this vehicle record");
    }

    const updatedVehicle = await prisma.$transaction(async (tx) => {
      const updated = await tx.vehicleMaster.update({
        where: { id },
        data: {
          mileage: body.mileage,
          exteriorColor: body.exteriorColor,
          interiorColor: body.interiorColor,
          trim: body.trim,
        },
      });

      if (body.categoryAttributes) {
        await tx.vehicleCategoryAttr.update({
          where: { vehicleId: id },
          data: { attributesJson: body.categoryAttributes },
        });
      }

      return updated;
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "VEHICLE_UPDATED",
      resourceType: "VehicleMaster",
      resourceId: id,
      ipAddress,
      userAgent,
      newValueJson: body,
    });

    return successResponse({ vehicle: updatedVehicle });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update vehicle record", "SERVER_ERROR", 500);
  }
}
