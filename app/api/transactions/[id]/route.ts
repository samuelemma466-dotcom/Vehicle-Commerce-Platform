import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateTransactionTransition } from "@/lib/services/statemachine.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { TransactionStatus } from "@prisma/client";

const updateTransactionSchema = z.object({
  status: z.nativeEnum(TransactionStatus),
  notes: z.string().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user } = await requireAuth(req);

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        listing: { include: { vehicle: true, media: true } },
        buyerUser: { select: { id: true, email: true, profile: true } },
        sellerUser: { select: { id: true, email: true, profile: true } },
        payment: {
          include: { attempts: true, allocations: true },
        },
        deliveryOrder: { include: { events: true } },
        dispute: { include: { decision: true } },
        ledgerEntries: true,
      },
    });

    if (!transaction) {
      throw new NotFoundError(`Transaction '${id}' not found`);
    }

    const isParty =
      transaction.buyerUserId === user.id ||
      transaction.sellerUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!isParty) {
      throw new ForbiddenError("You do not have access to this transaction");
    }

    return successResponse({ transaction });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch transaction details", "SERVER_ERROR", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateTransactionSchema);

    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundError(`Transaction '${id}' not found`);
    }

    const isAuthorized =
      existing.buyerUserId === user.id ||
      existing.sellerUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!isAuthorized) {
      throw new ForbiddenError("You are not authorized to update this transaction state");
    }

    validateTransactionTransition(existing.transactionStatus, body.status);

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        transactionStatus: body.status,
        ...(body.status === TransactionStatus.COMPLETED ? { completedAt: new Date() } : {}),
        ...(body.status === TransactionStatus.CANCELLED ? { cancelledAt: new Date() } : {}),
      },
    });

    await recordBusinessEvent({
      eventName: "TransactionStatusChanged",
      entityType: "Transaction",
      entityId: id,
      actorUserId: user.id,
      payloadJson: { oldStatus: existing.transactionStatus, newStatus: body.status },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "TRANSACTION_STATUS_UPDATED",
      resourceType: "Transaction",
      resourceId: id,
      ipAddress,
      userAgent,
      oldValueJson: { status: existing.transactionStatus },
      newValueJson: { status: body.status },
    });

    return successResponse({ transaction: updated });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update transaction status", "SERVER_ERROR", 500);
  }
}
