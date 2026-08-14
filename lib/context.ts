import { prisma } from "@/lib/prisma";
import { verifyAuthToken, getAuthTokenFromCookies, extractAuthTokenFromHeader, JWTPayload } from "@/lib/auth";
import { GlobalRole, AccountStatus } from "@prisma/client";

export interface RequestUserContext {
  id: string;
  email: string;
  globalRole: GlobalRole;
  status: AccountStatus;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function getRequestContext(req: Request): Promise<{
  user: RequestUserContext | null;
  ipAddress: string;
  userAgent: string;
}> {
  const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "unknown";

  // Check Bearer header first, then fallback to HTTP-only cookie
  let token = extractAuthTokenFromHeader(req);
  if (!token) {
    token = await getAuthTokenFromCookies();
  }

  if (!token) {
    return { user: null, ipAddress, userAgent };
  }

  const payload: JWTPayload | null = verifyAuthToken(token);
  if (!payload || !payload.userId) {
    return { user: null, ipAddress, userAgent };
  }

  // Fetch current user from Prisma to verify account status
  const dbUser = await prisma.user.findUnique({
    where: { id: payload.userId as string },
    select: {
      id: true,
      email: true,
      globalRole: true,
      status: true,
    },
  });

  if (!dbUser || dbUser.status !== AccountStatus.ACTIVE) {
    return { user: null, ipAddress, userAgent };
  }

  return {
    user: {
      id: dbUser.id,
      email: dbUser.email,
      globalRole: dbUser.globalRole,
      status: dbUser.status,
      sessionId: payload.sessionId as string | undefined,
      ipAddress,
      userAgent,
    },
    ipAddress,
    userAgent,
  };
}
