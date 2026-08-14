import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { OrgStatus } from "@prisma/client";
import { requireAuth, requireOrganizationPermission } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, ConflictError } from "@/lib/errors";

const createOrgSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  legalName: z.string().optional(),
  taxId: z.string().optional(),
  email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().optional(),
});

const updateOrgSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().min(2).optional(),
  legalName: z.string().optional(),
  taxId: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, createOrgSchema);

    // Check slug uniqueness
    const existing = await prisma.organization.findUnique({
      where: { slug: body.slug.toLowerCase() },
    });

    if (existing) {
      throw new ConflictError("An organization with this slug already exists");
    }

    const org = await prisma.$transaction(async (tx) => {
      const newOrg = await tx.organization.create({
        data: {
          name: body.name,
          slug: body.slug.toLowerCase(),
          legalName: body.legalName || null,
          taxId: body.taxId || null,
          email: body.email,
          phone: body.phone,
          address: body.address || null,
        },
      });

      // Add user as owner in OrganizationMember
      const member = await tx.organizationMember.create({
        data: {
          organizationId: newOrg.id,
          userId: user.id,
        },
      });

      // Assign ORG_OWNER role
      let ownerRole = await tx.orgRole.findFirst({
        where: { organizationId: newOrg.id, code: "ORG_OWNER" },
      });

      if (!ownerRole) {
        ownerRole = await tx.orgRole.create({
          data: {
            organizationId: newOrg.id,
            name: "Organization Owner",
            code: "ORG_OWNER",
            description: "Full owner access to dealer tenant",
          },
        });
      }

      await tx.orgRoleAssignment.create({
        data: {
          memberId: member.id,
          orgRoleId: ownerRole.id,
        },
      });

      return newOrg;
    });

    await recordBusinessEvent({
      eventName: "OrganizationCreated",
      entityType: "Organization",
      entityId: org.id,
      actorUserId: user.id,
      payloadJson: { slug: org.slug, name: org.name },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "ORGANIZATION_CREATED",
      resourceType: "Organization",
      resourceId: org.id,
      ipAddress,
      userAgent,
    });

    return successResponse({ organization: org }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create organization tenant", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const mode = searchParams.get("mode");

    if (mode === "my") {
      const { user } = await requireAuth(req);

      const memberships = await prisma.organizationMember.findMany({
        where: { userId: user.id, status: "ACTIVE" },
        include: {
          organization: true,
          roleAssignments: {
            include: { orgRole: true },
          },
        },
      });

      const orgs = memberships.map((m) => ({
        organization: m.organization,
        roles: m.roleAssignments.map((ra) => ra.orgRole.code),
        joinedAt: m.joinedAt,
      }));

      return successResponse({ organizations: orgs });
    }

    // Public / Directory view of partner dealerships & consignors
    const organizations = await prisma.organization.findMany({
      where: {
        status: { in: [OrgStatus.ACTIVE, OrgStatus.PENDING_REVIEW] },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        email: true,
        phone: true,
        address: true,
        logoUrl: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedOrgs = organizations.map((org) => ({
      id: org.id,
      name: org.name,
      slug: org.slug,
      email: org.email,
      phone: org.phone,
      address: org.address,
      logoUrl: org.logoUrl,
      status: org.status,
      isVerified: org.status === OrgStatus.ACTIVE,
      orgType: "Commercial Dealership",
      description: "Authorized partner dealership maintaining verified multi-point inspected fleet inventory.",
    }));

    return successResponse({ organizations: formattedOrgs });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch organizations", "SERVER_ERROR", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await validateRequestBody(req, updateOrgSchema);
    const { user, ipAddress, userAgent } = await requireOrganizationPermission(
      req,
      body.organizationId,
      "ORG_OWNER"
    );

    const { organizationId, ...updateData } = body;

    const updatedOrg = await prisma.organization.update({
      where: { id: organizationId },
      data: updateData,
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "ORGANIZATION_UPDATED",
      resourceType: "Organization",
      resourceId: updatedOrg.id,
      ipAddress,
      userAgent,
      newValueJson: updateData,
    });

    return successResponse({ organization: updatedOrg });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update organization tenant", "SERVER_ERROR", 500);
  }
}
