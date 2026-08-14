import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateQueryParams } from "@/lib/validation";
import { AppError } from "@/lib/errors";
import { GlobalRole } from "@prisma/client";

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  actorUserId: z.string().optional(),
  action: z.string().optional(),
  resourceType: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.OPERATIONS_STAFF,
    ]);

    const params = validateQueryParams(req.url, querySchema);
    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "50", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.actorUserId) where.actorUserId = params.actorUserId;
    if (params.action) where.action = { contains: params.action, mode: "insensitive" };
    if (params.resourceType) where.resourceType = params.resourceType;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        include: {
          actorUser: {
            select: { id: true, email: true, globalRole: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return successResponse(logs, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch system audit logs", "SERVER_ERROR", 500);
  }
}
