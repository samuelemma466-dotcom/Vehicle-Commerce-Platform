import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { moderateAndProcessMessage } from "@/lib/services/moderation.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";

const sendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().min(1, "Message content cannot be empty"),
  attachmentUrls: z.array(z.string().url()).optional(),
});

const querySchema = z.object({
  conversationId: z.string().uuid(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, sendMessageSchema);

    // Verify conversation participant access
    const participant = await prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId: body.conversationId,
          userId: user.id,
        },
      },
    });

    if (!participant && !["SUPER_ADMIN", "PLATFORM_ADMIN", "SUPPORT_STAFF"].includes(user.globalRole)) {
      throw new ForbiddenError("You are not a participant in this conversation");
    }

    // Create raw message record
    const message = await prisma.message.create({
      data: {
        conversationId: body.conversationId,
        senderUserId: user.id,
        body: body.body,
        attachmentUrls: body.attachmentUrls || [],
      },
    });

    // Process moderation (detect phone/email/urls/social handles & sanitize)
    const { sanitizedBody, isSanitized } = await moderateAndProcessMessage({
      messageId: message.id,
      originalBody: body.body,
      senderUserId: user.id,
      ipAddress,
      userAgent,
    });

    // If sanitized, update stored message body
    const finalMessage = isSanitized
      ? await prisma.message.update({
          where: { id: message.id },
          data: { body: sanitizedBody, isSanitized: true },
        })
      : message;

    // Touch conversation updatedAt
    await prisma.conversation.update({
      where: { id: body.conversationId },
      data: { updatedAt: new Date() },
    });

    return successResponse({ message: finalMessage }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to send message", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const params = validateQueryParams(req.url, querySchema);

    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "50", 10)));
    const skip = (page - 1) * limit;

    // Verify participant
    const participant = await prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId: params.conversationId,
          userId: user.id,
        },
      },
    });

    if (!participant && !["SUPER_ADMIN", "PLATFORM_ADMIN", "SUPPORT_STAFF"].includes(user.globalRole)) {
      throw new ForbiddenError("You do not have access to this conversation's messages");
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId: params.conversationId },
        skip,
        take: limit,
        include: {
          senderUser: {
            select: { id: true, email: true, globalRole: true, profile: true },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.message.count({ where: { conversationId: params.conversationId } }),
    ]);

    return successResponse(messages, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch messages", "SERVER_ERROR", 500);
  }
}
