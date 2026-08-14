import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { AppError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { EvaluationResult, InspectionStatus } from "@prisma/client";

const submitResultsSchema = z.object({
  overallScore: z.number().min(0).max(100),
  summaryNotes: z.string().min(5),
  results: z.array(
    z.object({
      itemId: z.string().uuid(),
      evaluation: z.nativeEnum(EvaluationResult),
      numericalValue: z.number().optional(),
      inspectorNotes: z.string().optional(),
      evidenceMediaUrl: z.string().url().optional(),
    })
  ),
  keyDefects: z.array(z.string()).optional(),
  listingIdToAttach: z.string().uuid().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await prisma.inspectionSession.findUnique({
      where: { id },
      include: {
        assignment: {
          include: {
            vehicle: true,
            inspectorUser: {
              select: { id: true, email: true, profile: true },
            },
          },
        },
        template: {
          include: {
            sections: {
              orderBy: { displayOrder: "asc" },
              include: { items: { orderBy: { displayOrder: "asc" } } },
            },
          },
        },
        results: true,
        report: true,
      },
    });

    if (!session) {
      throw new NotFoundError(`Inspection session '${id}' not found`);
    }

    return successResponse({ session });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch inspection session details", "SERVER_ERROR", 500);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user, ipAddress, userAgent } = await requireAuth(req);
    const body = await validateRequestBody(req, submitResultsSchema);

    const session = await prisma.inspectionSession.findUnique({
      where: { id },
      include: { assignment: true },
    });

    if (!session) {
      throw new NotFoundError(`Inspection session '${id}' not found`);
    }

    // Verify authorized inspector or staff
    const canSubmit =
      session.assignment.inspectorUserId === user.id ||
      ["SUPER_ADMIN", "PLATFORM_ADMIN", "OPERATIONS_STAFF"].includes(user.globalRole);

    if (!canSubmit) {
      throw new ForbiddenError("You are not assigned to perform this inspection");
    }

    const report = await prisma.$transaction(async (tx) => {
      // Upsert evaluation results
      for (const res of body.results) {
        await tx.inspectionResult.upsert({
          where: {
            sessionId_itemId: {
              sessionId: id,
              itemId: res.itemId,
            },
          },
          update: {
            evaluation: res.evaluation,
            numericalValue: res.numericalValue || null,
            inspectorNotes: res.inspectorNotes || null,
            evidenceMediaUrl: res.evidenceMediaUrl || null,
          },
          create: {
            sessionId: id,
            itemId: res.itemId,
            evaluation: res.evaluation,
            numericalValue: res.numericalValue || null,
            inspectorNotes: res.inspectorNotes || null,
            evidenceMediaUrl: res.evidenceMediaUrl || null,
          },
        });
      }

      // Update session status & score
      await tx.inspectionSession.update({
        where: { id },
        data: {
          overallScore: body.overallScore,
          summaryNotes: body.summaryNotes,
          status: InspectionStatus.COMPLETED,
          completedAt: new Date(),
        },
      });

      await tx.inspectionAssignment.update({
        where: { id: session.assignmentId },
        data: { status: InspectionStatus.COMPLETED },
      });

      // Generate public InspectionReport
      const newReport = await tx.inspectionReport.upsert({
        where: { sessionId: id },
        update: {
          score: body.overallScore,
          keyDefects: body.keyDefects || [],
          vehicleListingId: body.listingIdToAttach || null,
          certifiedAt: new Date(),
        },
        create: {
          sessionId: id,
          vehicleListingId: body.listingIdToAttach || null,
          score: body.overallScore,
          keyDefects: body.keyDefects || [],
          isPublic: true,
        },
      });

      // Update vehicle condition score
      await tx.vehicleMaster.update({
        where: { id: session.assignment.vehicleId },
        data: { conditionScore: body.overallScore },
      });

      return newReport;
    });

    await recordBusinessEvent({
      eventName: "InspectionCompleted",
      entityType: "InspectionReport",
      entityId: report.id,
      actorUserId: user.id,
      payloadJson: { sessionId: id, score: body.overallScore },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "INSPECTION_SUBMITTED",
      resourceType: "InspectionSession",
      resourceId: id,
      ipAddress,
      userAgent,
      newValueJson: { overallScore: body.overallScore },
    });

    return successResponse({ report });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to submit inspection session results", "SERVER_ERROR", 500);
  }
}
