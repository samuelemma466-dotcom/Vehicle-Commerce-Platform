import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError } from "@/lib/errors";
import { GlobalRole } from "@prisma/client";

const createTemplateSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(1), // PASSENGER, COMMERCIAL, MOTORCYCLE, HEAVY
  description: z.string().optional(),
  sections: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      displayOrder: z.number().default(0),
      items: z.array(
        z.object({
          title: z.string().min(1),
          criteria: z.string().min(1),
          severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
          displayOrder: z.number().default(0),
        })
      ),
    })
  ),
});

export async function POST(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.OPERATIONS_STAFF,
    ]);

    const body = await validateRequestBody(req, createTemplateSchema);

    // Get current max version for category
    const latest = await prisma.inspectionTemplate.findFirst({
      where: { category: body.category },
      orderBy: { version: "desc" },
    });

    const nextVersion = latest ? latest.version + 1 : 1;

    const template = await prisma.$transaction(async (tx) => {
      const newTemp = await tx.inspectionTemplate.create({
        data: {
          name: body.name,
          category: body.category,
          version: nextVersion,
          description: body.description || null,
        },
      });

      for (const sec of body.sections) {
        const createdSection = await tx.inspectionSection.create({
          data: {
            templateId: newTemp.id,
            title: sec.title,
            description: sec.description || null,
            displayOrder: sec.displayOrder,
          },
        });

        if (sec.items && sec.items.length > 0) {
          await tx.inspectionItem.createMany({
            data: sec.items.map((item) => ({
              sectionId: createdSection.id,
              title: item.title,
              criteria: item.criteria,
              severity: item.severity,
              displayOrder: item.displayOrder,
            })),
          });
        }
      }

      return newTemp;
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "INSPECTION_TEMPLATE_CREATED",
      resourceType: "InspectionTemplate",
      resourceId: template.id,
      ipAddress,
      userAgent,
      newValueJson: { name: template.name, category: template.category, version: template.version },
    });

    return successResponse({ template }, 201);
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to create inspection template", "SERVER_ERROR", 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const templates = await prisma.inspectionTemplate.findMany({
      where: { isActive: true },
      include: {
        sections: {
          orderBy: { displayOrder: "asc" },
          include: {
            items: { orderBy: { displayOrder: "asc" } },
          },
        },
      },
      orderBy: [{ category: "asc" }, { version: "desc" }],
    });

    return successResponse({ templates });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch inspection templates", "SERVER_ERROR", 500);
  }
}
