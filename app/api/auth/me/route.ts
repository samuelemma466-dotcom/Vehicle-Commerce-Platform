import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { AppError } from "@/lib/errors";

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        globalRole: true,
        status: true,
        isEmailVerified: true,
        createdAt: true,
        profile: true,
        orgMemberships: {
          select: {
            organization: {
              select: {
                id: true,
                name: true,
                slug: true,
                status: true,
              },
            },
          },
        },
      },
    });

    if (!fullUser) {
      return errorResponse("User profile not found", "NOT_FOUND", 404);
    }

    return successResponse({ user: fullUser });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch user session", "SERVER_ERROR", 500);
  }
}
