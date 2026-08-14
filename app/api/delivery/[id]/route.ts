import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateDeliveryTransition } from "@/lib/services/statemachine.service";
import { AppError, NotFoundError } from "@/lib/errors";
import { DeliveryStatus } from "@prisma/client";

const updateDeliverySchema = z.object({
  status: z.nativeEnum(DeliveryStatus),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateDeliverySchema);

    const delivery = await prisma.deliveryOrder.findUnique({
      where: { id },
    });

    if (!delivery) {
      throw new NotFoundError(`Delivery order '${id}' not found`);
    }

    validateDeliveryTransition(delivery.deliveryStatus, body.status);

    const updatedDelivery = await prisma.$transaction(async (tx) => {
      const updated = await tx.deliveryOrder.update({
        where: { id },
        data: {
          deliveryStatus: body.status,
          actualDeliveryAt: body.status === DeliveryStatus.CONFIRMED ? new Date() : undefined,
        },
      });

      // Log delivery tracking event
      await tx.deliveryEvent.create({
        data: {
          deliveryOrderId: id,
          eventName: body.status,
          locationGps: body.location || null,
          notes: body.notes || null,
        },
      });

      return updated;
    });

    await recordBusinessEvent({
      eventName: "DeliveryStatusUpdated",
      entityType: "DeliveryOrder",
      entityId: id,
      actorUserId: user.id,
      payloadJson: { status: body.status, location: body.location },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "DELIVERY_STATUS_UPDATED",
      resourceType: "DeliveryOrder",
      resourceId: id,
      ipAddress,
      userAgent,
      oldValueJson: { status: delivery.deliveryStatus },
      newValueJson: { status: body.status },
    });

    return successResponse({ delivery: updatedDelivery });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update delivery order status", "SERVER_ERROR", 500);
  }
}
