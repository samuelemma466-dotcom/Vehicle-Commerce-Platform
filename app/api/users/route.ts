import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody, validateQueryParams } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError } from "@/lib/errors";
import { GlobalRole } from "@prisma/client";

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  role: z.string().optional(),
});

const updateProfileSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phoneNumber: z.string().optional(),
  addressLine1: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    // Only platform staff/admins can list users
    await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.PLATFORM_STAFF,
      GlobalRole.SUPPORT_STAFF,
    ]);

    const params = validateQueryParams(req.url, querySchema);
    const page = Math.max(1, parseInt(params.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "20", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.search) {
      where.OR = [
        { email: { contains: params.search, mode: "insensitive" } },
        { profile: { firstName: { contains: params.search, mode: "insensitive" } } },
        { profile: { lastName: { contains: params.search, mode: "insensitive" } } },
      ];
    }
    if (params.role) {
      where.globalRole = params.role as GlobalRole;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          globalRole: true,
          status: true,
          isEmailVerified: true,
          createdAt: true,
          profile: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    return successResponse(users, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch users", "SERVER_ERROR", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, updateProfileSchema);

    const updatedProfile = await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: { ...body },
      create: {
        userId: user.id,
        firstName: body.firstName || "User",
        lastName: body.lastName || "Name",
        ...body,
      },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "PROFILE_UPDATED",
      resourceType: "UserProfile",
      resourceId: updatedProfile.id,
      ipAddress,
      userAgent,
      newValueJson: body,
    });

    return successResponse({ profile: updatedProfile });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update profile", "SERVER_ERROR", 500);
  }
}
