import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordSecurityEvent } from "@/lib/services/audit.service";
import { IntermediaryBypassError, AppError, NotFoundError } from "@/lib/errors";
import { ConversationType, SecuritySeverity } from "@prisma/client";

const createConversationSchema = z.object({
  listingId: z.string().uuid().optional(),
  transactionId: z.string().uuid().optional(),
  conversationType: z.nativeEnum(ConversationType),
  targetParticipantUserIds: z.array(z.string().uuid()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, createConversationSchema);

    // Strict Intermediary Enforcement:
    // Verify that the conversation is strictly BUYER_PLATFORM or SELLER_PLATFORM
    if (
      body.conversationType !== ConversationType.BUYER_PLATFORM &&
      body.conversationType !== ConversationType.SELLER_PLATFORM
    ) {
      await recordSecurityEvent({
        userId: user.id,
        eventType: "ILLEGAL_CONVERSATION_TYPE_ATTEMPT",
        severity: SecuritySeverity.HIGH,
        detailsJson: { attemptedType: body.conversationType },
        ipAddress,
        userAgent,
      });
      throw new IntermediaryBypassError("Direct buyer-seller messaging channels are strictly prohibited by platform architecture.");
    }

    // Check if listing belongs to a seller, verify current user isn't trying to create a direct channel
    if (body.listingId) {
      const listing = await prisma.vehicleListing.findUnique({ where: { id: body.listingId } });
      if (!listing) throw new NotFoundError("Listing not found");

      // If buyer is creating a BUYER_PLATFORM conversation on a listing, ensure seller is NOT added directly as a participant
      if (body.conversationType === ConversationType.BUYER_PLATFORM && body.targetParticipantUserIds) {
        if (body.targetParticipantUserIds.includes(listing.sellerUserId)) {
          await recordSecurityEvent({
            userId: user.id,
            eventType: "DIRECT_BUYER_SELLER_CHAT_ATTEMPT",
            severity: SecuritySeverity.HIGH,
            detailsJson: { listingId: body.listingId, sellerUserId: listing.sellerUserId },
            ipAddress,
            userAgent,
          });
          throw new IntermediaryBypassError("You cannot initiate direct communication with the vehicle seller. All inquiries are managed by Platform Admins.");
        }
      }
    }

    // Find platform support / admin user to act as intermediary representative
    const platformStaff = await prisma.user.findFirst({
      where: {
        globalRole: { in: ["SUPER_ADMIN", "PLATFORM_ADMIN", "SUPPORT_STAFF", "OPERATIONS_STAFF"] },
      },
    });

    const conversation = await prisma.$transaction(async (tx) => {
      const conv = await tx.conversation.create({
        data: {
          listingId: body.listingId || null,
          transactionId: body.transactionId || null,
          conversationType: body.conversationType,
        },
      });

      // Add initiating user
      await tx.conversationParticipant.create({
        data: {
          conversationId: conv.id,
          userId: user.id,
        },
      });

      // Add Platform Representative
      if (platformStaff && platformStaff.id !== user.id) {
        await tx.conversationParticipant.create({
          data: {
            conversationId: conv.id,
            userId: platformStaff.id,
          },
        });
      }

      return conv;
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "CONVERSATION_CREATED",
      resourceType: "Conversation",
      resourceId: conversation.id,
      ipAddress,
      userAgent,
      newValueJson: { conversationType: body.conversationType, listingId: body.listingId },
    });

    return successResponse({ conversation }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create conversation", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);

    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId: user.id },
        },
      },
      include: {
        listing: {
          select: { id: true, title: true, price: true },
        },
        participants: {
          include: {
            user: { select: { id: true, email: true, globalRole: true, profile: true } },
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return successResponse({ conversations });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch conversations", "SERVER_ERROR", 500);
  }
}
