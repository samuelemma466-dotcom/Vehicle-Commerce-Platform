import { NextRequest } from "next/server";
import { clearAuthCookie } from "@/lib/auth";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError } from "@/lib/errors";

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);

    await clearAuthCookie();

    await recordAuditLog({
      actorUserId: user.id,
      action: "USER_LOGOUT",
      resourceType: "User",
      resourceId: user.id,
      ipAddress,
      userAgent,
    });

    return successResponse({ message: "Successfully logged out" });
  } catch (error: any) {
    // If unauthenticated, still clear cookie cleanly
    await clearAuthCookie();
    if (error instanceof AppError) {
      return successResponse({ message: "Logged out" });
    }
    return errorResponse("Logout failed", "SERVER_ERROR", 500);
  }
}
