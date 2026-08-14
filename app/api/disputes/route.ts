import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { DisputeStatus, TransactionStatus } from "@prisma/client";

const openDisputeSchema = z.object({
  transactionId: z.string().uuid(),
  reason: z.string().min(10),
  description: z.string().min(20),
  evidenceUrls: z.array(z.string().url()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, openDisputeSchema);

    const transaction = await prisma.transaction.findUnique({
      where: { id: body.transactionId },
    });

    if (!transaction) throw new NotFoundError("Transaction not found");

    const isParty = transaction.buyerUserId === user.id || transaction.sellerUserId === user.id;
    if (!isParty) {
      throw new ForbiddenError("Only transaction buyer or seller can open a dispute");
    }

    const dispute = await prisma.$transaction(async (tx) => {
      const newDispute = await tx.dispute.create({
        data: {
          transactionId: body.transactionId,
          initiatorUserId: user.id,
          reasonCategory: body.reason,
          description: body.description,
          disputeStatus: DisputeStatus.OPEN,
        },
      });

      // Transition transaction state to DISPUTED
      await tx.transaction.update({
        where: { id: body.transactionId },
        data: { transactionStatus: TransactionStatus.DISPUTED },
      });

      return newDispute;
    });

    await recordBusinessEvent({
      eventName: "DisputeOpened",
      entityType: "Dispute",
      entityId: dispute.id,
      actorUserId: user.id,
      payloadJson: { transactionId: body.transactionId, reason: body.reason },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "DISPUTE_OPENED",
      resourceType: "Dispute",
      resourceId: dispute.id,
      ipAddress,
      userAgent,
    });

    return successResponse({ dispute }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to open dispute case", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);

    const disputes = await prisma.dispute.findMany({
      where: ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF", "SUPPORT_STAFF"].includes(user.globalRole)
        ? {}
        : {
            transaction: {
              OR: [{ buyerUserId: user.id }, { sellerUserId: user.id }],
            },
          },
      include: {
        transaction: { select: { id: true, reference: true, transactionStatus: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ disputes });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch disputes", "SERVER_ERROR", 500);
  }
}
