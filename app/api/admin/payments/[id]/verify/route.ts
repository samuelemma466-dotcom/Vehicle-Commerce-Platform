import { NextRequest } from "next/server";
import { z } from "zod";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { adminReviewBankTransferPayment } from "@/lib/services/payment.service";
import { AppError } from "@/lib/errors";
import { GlobalRole } from "@prisma/client";

const reviewPaymentSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT", "REQUEST_EVIDENCE"]),
  notes: z.string().optional(),
  rejectionReason: z.string().optional(),
  evidenceInstructions: z.string().optional(),
  verifiedAmount: z.number().positive().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, ipAddress } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.PLATFORM_STAFF,
    ]);

    const { id } = await params;
    const body = await validateRequestBody(req, reviewPaymentSchema);

    const result = await adminReviewBankTransferPayment({
      paymentAttemptId: id,
      actorUserId: user.id,
      decision: body.decision,
      notes: body.notes,
      rejectionReason: body.rejectionReason,
      evidenceInstructions: body.evidenceInstructions,
      verifiedAmount: body.verifiedAmount,
      ipAddress,
    });

    return successResponse(result, 200);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to review bank transfer payment", "SERVER_ERROR", 500);
  }
}
