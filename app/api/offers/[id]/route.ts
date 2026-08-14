import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { validateOfferTransition } from "@/lib/services/statemachine.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { OfferStatus, ListingStatus, TransactionStatus, PaymentStatus } from "@prisma/client";

const updateOfferSchema = z.object({
  status: z.nativeEnum(OfferStatus),
  counterAmount: z.number().positive().optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateOfferSchema);

    const offer = await prisma.offer.findUnique({
      where: { id },
      include: {
        listing: true,
      },
    });

    if (!offer) {
      throw new NotFoundError(`Offer '${id}' not found`);
    }

    validateOfferTransition(offer.offerStatus, body.status);

    const result = await prisma.$transaction(async (tx) => {
      const updatedOffer = await tx.offer.update({
        where: { id },
        data: {
          offerStatus: body.status,
          ...(body.counterAmount ? { currentPrice: body.counterAmount } : {}),
        },
      });

      let transaction = null;

      // If ACCEPTED, initialize authoritative Transaction & Payment records
      if (body.status === OfferStatus.ACCEPTED) {
        const agreedPrice = body.counterAmount || offer.currentPrice;
        const reference = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

        transaction = await tx.transaction.create({
          data: {
            reference,
            listingId: offer.listingId,
            offerId: offer.id,
            buyerUserId: offer.buyerUserId,
            sellerUserId: offer.listing.sellerUserId,
            organizationId: offer.listing.organizationId,
            transactionStatus: TransactionStatus.CREATED,
            payment: {
              create: {
                requiredAmount: agreedPrice,
                paidAmount: 0,
                remainingAmount: agreedPrice,
                currency: offer.currency,
                paymentStatus: PaymentStatus.INITIATED,
              },
            },
          },
          include: { payment: true },
        });

        // Lock listing to RESERVED
        await tx.vehicleListing.update({
          where: { id: offer.listingId },
          data: { listingStatus: ListingStatus.RESERVED },
        });
      }

      return { offer: updatedOffer, transaction };
    });

    await recordBusinessEvent({
      eventName: "OfferStatusUpdated",
      entityType: "Offer",
      entityId: id,
      actorUserId: user.id,
      payloadJson: { status: body.status, counterAmount: body.counterAmount },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "OFFER_UPDATED",
      resourceType: "Offer",
      resourceId: id,
      ipAddress,
      userAgent,
      oldValueJson: { status: offer.offerStatus },
      newValueJson: body,
    });

    return successResponse(result);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update offer", "SERVER_ERROR", 500);
  }
}
