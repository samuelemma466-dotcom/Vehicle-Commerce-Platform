import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError } from "@/lib/errors";
import { GlobalRole, DeliveryStatus } from "@prisma/client";

const createDeliverySchema = z.object({
  transactionId: z.string().uuid(),
  carrierName: z.string().min(2),
  pickupAddress: z.string().min(5),
  deliveryAddress: z.string().min(5),
  estimatedPickupAt: z.string().datetime().optional(),
  estimatedDeliveryAt: z.string().datetime().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.OPERATIONS_STAFF,
    ]);

    const body = await validateRequestBody(req, createDeliverySchema);

    const transaction = await prisma.transaction.findUnique({
      where: { id: body.transactionId },
    });

    if (!transaction) throw new NotFoundError("Transaction not found");

    const delivery = await prisma.deliveryOrder.create({
      data: {
        transactionId: body.transactionId,
        carrierName: body.carrierName,
        pickupAddress: body.pickupAddress,
        deliveryAddress: body.deliveryAddress,
        estimatedDeliveryAt: body.estimatedDeliveryAt ? new Date(body.estimatedDeliveryAt) : null,
        deliveryStatus: DeliveryStatus.SCHEDULED,
      },
    });

    await recordBusinessEvent({
      eventName: "DeliveryScheduled",
      entityType: "DeliveryOrder",
      entityId: delivery.id,
      actorUserId: user.id,
      payloadJson: { carrierName: body.carrierName },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "DELIVERY_SCHEDULED",
      resourceType: "DeliveryOrder",
      resourceId: delivery.id,
      ipAddress,
      userAgent,
    });

    return successResponse({ delivery }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to schedule delivery order", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);

    const deliveries = await prisma.deliveryOrder.findMany({
      where: ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole)
        ? {}
        : {
            transaction: {
              OR: [{ buyerUserId: user.id }, { sellerUserId: user.id }],
            },
          },
      include: {
        transaction: { select: { id: true, reference: true, transactionStatus: true } },
        events: { orderBy: { timestamp: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ deliveries });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch delivery orders", "SERVER_ERROR", 500);
  }
}
