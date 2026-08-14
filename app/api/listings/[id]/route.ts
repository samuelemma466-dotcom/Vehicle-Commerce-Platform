import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateListingTransition } from "@/lib/services/statemachine.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { ListingStatus } from "@prisma/client";

const updateListingSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  status: z.nativeEnum(ListingStatus).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const listing = await prisma.vehicleListing.findUnique({
      where: { id },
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
        updatedAt: true,
        vehicle: {
          include: { categoryAttrs: true },
        },
        media: { orderBy: { displayOrder: "asc" } },
        inspectionReport: true,
        organization: {
          select: { id: true, name: true, slug: true, logoUrl: true },
        },
      },
    });

    if (!listing) {
      throw new NotFoundError(`Listing '${id}' not found`);
    }

    return successResponse({ listing });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch listing details", "SERVER_ERROR", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateListingSchema);

    const existing = await prisma.vehicleListing.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundError(`Listing '${id}' not found`);
    }

    // Check authorization: seller owner or platform staff/admin
    const isOwner =
      existing.sellerUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!isOwner) {
      throw new ForbiddenError("You are not authorized to modify this listing");
    }

    // Validate state transition if status is being updated
    if (body.status && body.status !== existing.listingStatus) {
      validateListingTransition(existing.listingStatus, body.status);
    }

    const updated = await prisma.vehicleListing.update({
      where: { id },
      data: {
        title: body.title,
        description: body.description,
        price: body.price,
        listingStatus: body.status,
        publishedAt: body.status === ListingStatus.PUBLISHED ? new Date() : undefined,
      },
    });

    if (body.status) {
      await recordBusinessEvent({
        eventName: "ListingStatusChanged",
        entityType: "VehicleListing",
        entityId: id,
        actorUserId: user.id,
        payloadJson: { oldStatus: existing.listingStatus, newStatus: body.status },
      });
    }

    await recordAuditLog({
      actorUserId: user.id,
      action: "LISTING_UPDATED",
      resourceType: "VehicleListing",
      resourceId: id,
      ipAddress,
      userAgent,
      oldValueJson: { title: existing.title, price: existing.price, status: existing.listingStatus },
      newValueJson: body,
    });

    return successResponse({ listing: updated });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update listing", "SERVER_ERROR", 500);
  }
}
