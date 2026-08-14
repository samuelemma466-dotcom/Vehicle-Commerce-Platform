import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError } from "@/lib/errors";
import { GlobalRole, InspectionStatus } from "@prisma/client";

const createAssignmentSchema = z.object({
  vehicleId: z.string().uuid(),
  inspectorUserId: z.string().uuid(),
  templateId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.OPERATIONS_STAFF,
    ]);

    const body = await validateRequestBody(req, createAssignmentSchema);

    // Verify vehicle & inspector
    const [vehicle, inspector, template] = await Promise.all([
      prisma.vehicleMaster.findUnique({ where: { id: body.vehicleId } }),
      prisma.user.findUnique({ where: { id: body.inspectorUserId } }),
      prisma.inspectionTemplate.findUnique({ where: { id: body.templateId } }),
    ]);

    if (!vehicle) throw new NotFoundError("Vehicle not found");
    if (!inspector) throw new NotFoundError("Inspector user not found");
    if (!template) throw new NotFoundError("Inspection template not found");

    const assignment = await prisma.$transaction(async (tx) => {
      const newAssignment = await tx.inspectionAssignment.create({
        data: {
          vehicleId: body.vehicleId,
          inspectorUserId: body.inspectorUserId,
          scheduledAt: new Date(body.scheduledAt),
          notes: body.notes || null,
          status: InspectionStatus.SCHEDULED,
        },
      });

      // Bind session strictly to template version
      await tx.inspectionSession.create({
        data: {
          assignmentId: newAssignment.id,
          templateId: template.id,
          status: InspectionStatus.SCHEDULED,
        },
      });

      return newAssignment;
    });

    await recordBusinessEvent({
      eventName: "InspectionScheduled",
      entityType: "InspectionAssignment",
      entityId: assignment.id,
      actorUserId: user.id,
      payloadJson: { vehicleId: body.vehicleId, inspectorUserId: body.inspectorUserId },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "INSPECTION_ASSIGNED",
      resourceType: "InspectionAssignment",
      resourceId: assignment.id,
      ipAddress,
      userAgent,
    });

    return successResponse({ assignment }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to schedule inspection assignment", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth(req);

    const where: any = {};
    if (user.globalRole === GlobalRole.INSPECTOR) {
      where.inspectorUserId = user.id;
    }

    const assignments = await prisma.inspectionAssignment.findMany({
      where,
      include: {
        vehicle: true,
        session: {
          include: { template: true },
        },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return successResponse({ assignments });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch inspection assignments", "SERVER_ERROR", 500);
  }
}
