import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { getBankTransferDetails } from "@/lib/services/payment.service";
import { AppError } from "@/lib/errors";

const initPaymentSchema = z.object({
  transactionId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const body = await validateRequestBody(req, initPaymentSchema);

    const result = await getBankTransferDetails({
      transactionId: body.transactionId,
      userId: user.id,
      userRole: user.globalRole,
    });

    return successResponse(result, 200);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to retrieve bank transfer payment instructions", "SERVER_ERROR", 500);
  }
}
