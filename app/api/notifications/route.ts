import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateQueryParams } from "@/lib/validation";
import { AppError } from "@/lib/errors";

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  unreadOnly: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);
    const params = validateQueryParams(req.url, querySchema);

    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "20", 10)));
    const skip = (page - 1) * limit;

    const where: any = { userId: user.id };
    if (params.unreadOnly === "true") {
      where.isRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    ]);

    return successResponse(notifications, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      unreadCount,
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch notifications", "SERVER_ERROR", 500);
  }
}
