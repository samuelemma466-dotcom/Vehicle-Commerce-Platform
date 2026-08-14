import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signAuthToken, setAuthCookie } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordSecurityEvent } from "@/lib/services/audit.service";
import { UnauthorizedError, AppError } from "@/lib/errors";
import { SecuritySeverity, AccountStatus } from "@prisma/client";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "unknown";

  try {
    const body = await validateRequestBody(req, loginSchema);

    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
      include: { profile: true },
    });

    if (!user) {
      await recordSecurityEvent({
        eventType: "FAILED_LOGIN_UNKNOWN_EMAIL",
        severity: SecuritySeverity.LOW,
        detailsJson: { email: body.email },
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError("Invalid email or password credentials");
    }

    if (user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedError("Account is suspended or inactive. Please contact support.");
    }

    const isValidPassword = await verifyPassword(body.password, user.passwordHash);
    if (!isValidPassword) {
      await recordSecurityEvent({
        userId: user.id,
        eventType: "FAILED_LOGIN_INVALID_PASSWORD",
        severity: SecuritySeverity.MEDIUM,
        detailsJson: { email: user.email },
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError("Invalid email or password credentials");
    }

    // Create session record
    const session = await prisma.userSession.create({
      data: {
        userId: user.id,
        token: `sess_${Date.now()}_${Math.random().toString(36).substring(2)}`,
        ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      globalRole: user.globalRole,
      sessionId: session.id,
    });

    await setAuthCookie(token);

    await recordAuditLog({
      actorUserId: user.id,
      action: "USER_LOGIN_SUCCESS",
      resourceType: "UserSession",
      resourceId: session.id,
      ipAddress,
      userAgent,
    });

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        globalRole: user.globalRole,
        status: user.status,
        profile: user.profile,
      },
      token,
    });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    console.error("Login Error:", error);
    return errorResponse("Internal server error during authentication", "SERVER_ERROR", 500);
  }
}
