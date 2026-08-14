import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { TransactionStatus, PaymentStatus, ListingStatus } from "@prisma/client";

const createTransactionSchema = z.object({
  listingId: z.string().uuid(),
  offerId: z.string().uuid(),
  agreedPrice: z.number().positive(),
});

const querySchema = z.object({
  status: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, createTransactionSchema);

    const listing = await prisma.vehicleListing.findUnique({
      where: { id: body.listingId },
    });

    if (!listing) {
      throw new NotFoundError("Listing not found");
    }

    if (listing.sellerUserId === user.id) {
      throw new ForbiddenError("Sellers cannot initiate a transaction as buyer on their own vehicle");
    }

    const reference = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    const transaction = await prisma.$transaction(async (tx) => {
      const newTxn = await tx.transaction.create({
        data: {
          reference,
          listingId: body.listingId,
          offerId: body.offerId,
          buyerUserId: user.id,
          sellerUserId: listing.sellerUserId,
          organizationId: listing.organizationId,
          transactionStatus: TransactionStatus.CREATED,
          payment: {
            create: {
              requiredAmount: body.agreedPrice,
              paidAmount: 0,
              remainingAmount: body.agreedPrice,
              currency: listing.currency,
              paymentStatus: PaymentStatus.INITIATED,
            },
          },
        },
        include: { payment: true },
      });

      await tx.vehicleListing.update({
        where: { id: body.listingId },
        data: { listingStatus: ListingStatus.RESERVED },
      });

      return newTxn;
    });

    await recordBusinessEvent({
      eventName: "TransactionCreated",
      entityType: "Transaction",
      entityId: transaction.id,
      actorUserId: user.id,
      payloadJson: { reference: transaction.reference, agreedPrice: body.agreedPrice },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "TRANSACTION_CREATED",
      resourceType: "Transaction",
      resourceId: transaction.id,
      ipAddress,
      userAgent,
      newValueJson: { reference: transaction.reference, price: body.agreedPrice },
    });

    return successResponse({ transaction }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create transaction", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const params = validateQueryParams(req.url, querySchema);

    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "20", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) where.transactionStatus = params.status as TransactionStatus;

    if (!["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole)) {
      where.OR = [
        { buyerUserId: user.id },
        { sellerUserId: user.id },
      ];
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        include: {
          listing: {
            select: { id: true, title: true, vehicle: true },
          },
          buyerUser: { select: { id: true, email: true, profile: true } },
          sellerUser: { select: { id: true, email: true, profile: true } },
          payment: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.transaction.count({ where }),
    ]);

    return successResponse(transactions, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch transactions", "SERVER_ERROR", 500);
  }
}
