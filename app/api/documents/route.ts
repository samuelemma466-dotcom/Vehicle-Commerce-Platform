import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";

const uploadDocumentSchema = z.object({
  transactionId: z.string().uuid(),
  docType: z.string().min(2),
  fileUrl: z.string().url(),
  mimeType: z.string().optional(),
});

const querySchema = z.object({
  transactionId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, uploadDocumentSchema);

    const transaction = await prisma.transaction.findUnique({
      where: { id: body.transactionId },
    });

    if (!transaction) {
      throw new NotFoundError("Transaction not found");
    }

    const isAuthorized =
      transaction.buyerUserId === user.id ||
      transaction.sellerUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!isAuthorized) {
      throw new ForbiddenError("You are not authorized to upload documents for this transaction");
    }

    const document = await prisma.document.create({
      data: {
        transactionId: body.transactionId,
        userId: user.id,
        docType: body.docType,
        storageUrl: body.fileUrl,
        mimeType: body.mimeType || "application/pdf",
      },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "DOCUMENT_UPLOADED",
      resourceType: "Document",
      resourceId: document.id,
      ipAddress,
      userAgent,
      newValueJson: { docType: body.docType, storageUrl: body.fileUrl },
    });

    return successResponse({ document }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to save transaction document", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const params = validateQueryParams(req.url, querySchema);

    const transaction = await prisma.transaction.findUnique({
      where: { id: params.transactionId },
    });

    if (!transaction) {
      throw new NotFoundError("Transaction not found");
    }

    const isAuthorized =
      transaction.buyerUserId === user.id ||
      transaction.sellerUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!isAuthorized) {
      throw new ForbiddenError("Access denied");
    }

    const documents = await prisma.document.findMany({
      where: { transactionId: params.transactionId },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ documents });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch documents", "SERVER_ERROR", 500);
  }
}
