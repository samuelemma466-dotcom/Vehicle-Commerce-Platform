import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { getBankTransferDetails } from "@/lib/services/payment.service";
import { AppError, ValidationError } from "@/lib/errors";

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const transactionId = searchParams.get("transactionId");

    if (!transactionId) {
      throw new ValidationError("transactionId query parameter is required");
    }

    const details = await getBankTransferDetails({
      transactionId,
      userId: user.id,
      userRole: user.globalRole,
    });

    return successResponse(details, 200);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch bank transfer details", "SERVER_ERROR", 500);
  }
}
