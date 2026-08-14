import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateDisputeTransition } from "@/lib/services/statemachine.service";
import { AppError, NotFoundError } from "@/lib/errors";
import { DisputeStatus, GlobalRole } from "@prisma/client";

const updateDisputeSchema = z.object({
  status: z.nativeEnum(DisputeStatus),
  resolutionNotes: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.OPERATIONS_STAFF,
    ]);

    const body = await validateRequestBody(req, updateDisputeSchema);

    const dispute = await prisma.dispute.findUnique({
      where: { id },
    });

    if (!dispute) throw new NotFoundError("Dispute case not found");

    validateDisputeTransition(dispute.disputeStatus, body.status);

    const updated = await prisma.dispute.update({
      where: { id },
      data: {
        disputeStatus: body.status,
        resolutionNotes: body.resolutionNotes || dispute.resolutionNotes,
      },
    });

    await recordBusinessEvent({
      eventName: "DisputeStatusUpdated",
      entityType: "Dispute",
      entityId: id,
      actorUserId: user.id,
      payloadJson: { status: body.status },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "DISPUTE_UPDATED",
      resourceType: "Dispute",
      resourceId: id,
      ipAddress,
      userAgent,
      oldValueJson: { status: dispute.disputeStatus },
      newValueJson: { status: body.status },
    });

    return successResponse({ dispute: updated });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update dispute case", "SERVER_ERROR", 500);
  }
}
