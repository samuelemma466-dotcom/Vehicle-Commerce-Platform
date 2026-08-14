import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { submitBankTransferProof } from "@/lib/services/payment.service";
import { AppError } from "@/lib/errors";

const submitProofSchema = z.object({
  transactionId: z.string().uuid(),
  senderBankName: z.string().min(2, "Sender bank name is required"),
  senderAccountName: z.string().min(2, "Sender account name is required"),
  senderAccountNumber: z.string().optional(),
  transferReference: z.string().min(3, "Bank transfer transaction reference or ID is required"),
  paidAmount: z.number().positive("Paid amount must be greater than zero"),
  proofDocumentUrl: z.string().url("Proof document URL must be a valid URL").optional().or(z.literal("")),
  proofNotes: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress } = await requireAuth(req);
    const body = await validateRequestBody(req, submitProofSchema);

    const result = await submitBankTransferProof({
      transactionId: body.transactionId,
      userId: user.id,
      senderBankName: body.senderBankName,
      senderAccountName: body.senderAccountName,
      senderAccountNumber: body.senderAccountNumber,
      transferReference: body.transferReference,
      paidAmount: body.paidAmount,
      proofDocumentUrl: body.proofDocumentUrl || undefined,
      proofNotes: body.proofNotes || undefined,
      ipAddress,
    });

    return successResponse(result, 200);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to submit bank transfer proof", "SERVER_ERROR", 500);
  }
}
