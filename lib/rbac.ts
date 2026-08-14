import { prisma } from "@/lib/prisma";
import { getRequestContext, RequestUserContext } from "./context";
import { UnauthorizedError, ForbiddenError } from "./errors";
import { GlobalRole } from "@prisma/client";

/**
 * Ensures the request is authenticated with an active user session.
 */
export async function requireAuth(req: Request): Promise<{
  user: RequestUserContext;
  ipAddress: string;
  userAgent: string;
}> {
  const { user, ipAddress, userAgent } = await getRequestContext(req);
  if (!user) {
    throw new UnauthorizedError("Authentication required or session expired");
  }
  return { user, ipAddress, userAgent };
}

/**
 * Ensures the user has one of the specified global platform roles.
 */
export async function requirePlatformRole(
  req: Request,
  allowedRoles: GlobalRole[]
): Promise<{ user: RequestUserContext; ipAddress: string; userAgent: string }> {
  const ctx = await requireAuth(req);
  
  // SUPER_ADMIN always has full platform permissions
  if (ctx.user.globalRole === GlobalRole.SUPER_ADMIN) {
    return ctx;
  }

  if (!allowedRoles.includes(ctx.user.globalRole)) {
    throw new ForbiddenError(
      `Role '${ctx.user.globalRole}' is not authorized to perform this operation`
    );
  }

  return ctx;
}

/**
 * Ensures the user possesses a specific global platform permission code.
 */
export async function requirePermission(
  req: Request,
  permissionCode: string
): Promise<{ user: RequestUserContext; ipAddress: string; userAgent: string }> {
  const ctx = await requireAuth(req);

  if (ctx.user.globalRole === GlobalRole.SUPER_ADMIN) {
    return ctx;
  }

  // Find user's role assignments and check permissions
  const userRoles = await prisma.userRoleAssignment.findMany({
    where: { userId: ctx.user.id },
    select: {
      role: {
        select: {
          permissions: {
            select: {
              permission: {
                select: { code: true },
              },
            },
          },
        },
      },
    },
  });

  const hasPermission = userRoles.some((ura) =>
    ura.role.permissions.some((rp) => rp.permission.code === permissionCode)
  );

  if (!hasPermission) {
    throw new ForbiddenError(`Missing required platform permission: ${permissionCode}`);
  }

  return ctx;
}

/**
 * Ensures the user is an active member of the specified organization tenant.
 */
export async function requireOrganizationMember(
  req: Request,
  organizationId: string
): Promise<{
  user: RequestUserContext;
  membership: { id: string; organizationId: string; status: string };
  ipAddress: string;
  userAgent: string;
}> {
  const ctx = await requireAuth(req);

  // SUPER_ADMIN can bypass org isolation for operational oversight
  if (ctx.user.globalRole === GlobalRole.SUPER_ADMIN) {
    return {
      user: ctx.user,
      membership: { id: "super_admin_bypass", organizationId, status: "ACTIVE" },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    };
  }

  const membership = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: ctx.user.id,
      },
    },
  });

  if (!membership || membership.status !== "ACTIVE") {
    throw new ForbiddenError("You are not an active member of this organization tenant");
  }

  return { user: ctx.user, membership, ipAddress: ctx.ipAddress, userAgent: ctx.userAgent };
}

/**
 * Ensures the user has a specific organization role permission within the tenant.
 */
export async function requireOrganizationPermission(
  req: Request,
  organizationId: string,
  permissionCode: string
): Promise<{ user: RequestUserContext; ipAddress: string; userAgent: string }> {
  const ctx = await requireOrganizationMember(req, organizationId);

  if (ctx.user.globalRole === GlobalRole.SUPER_ADMIN) {
    return { user: ctx.user, ipAddress: ctx.ipAddress, userAgent: ctx.userAgent };
  }

  // Fetch member's assigned org roles and permissions
  const memberRoles = await prisma.orgRoleAssignment.findMany({
    where: { memberId: ctx.membership.id },
    select: {
      orgRole: {
        select: { code: true },
      },
    },
  });

  // Check if any code matches or if member is ORG_OWNER / ORG_ADMIN
  const isOrgAdmin = memberRoles.some(
    (ra) => ra.orgRole.code === "ORG_OWNER" || ra.orgRole.code === "ORG_ADMIN" || ra.orgRole.code === permissionCode
  );

  if (!isOrgAdmin) {
    throw new ForbiddenError(`Missing required organization permission '${permissionCode}' for tenant ${organizationId}`);
  }

  return { user: ctx.user, ipAddress: ctx.ipAddress, userAgent: ctx.userAgent };
}
