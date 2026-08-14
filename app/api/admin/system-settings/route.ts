import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog } from "@/lib/services/audit.service";
import { AppError } from "@/lib/errors";
import { GlobalRole } from "@prisma/client";

const updateSettingSchema = z.object({
  key: z.string().min(1),
  value: z.any(),
  description: z.string().optional(),
  isPublic: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  try {
    await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
    ]);

    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: "asc" },
    });

    return successResponse({ settings });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch system settings", "SERVER_ERROR", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user, ipAddress, userAgent } = await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
    ]);

    const body = await validateRequestBody(req, updateSettingSchema);
    const valueString = typeof body.value === "string" ? body.value : JSON.stringify(body.value);

    const setting = await prisma.systemSetting.upsert({
      where: { key: body.key },
      update: {
        value: valueString,
        description: body.description || undefined,
        isPublic: body.isPublic,
      },
      create: {
        key: body.key,
        value: valueString,
        description: body.description || null,
        isPublic: body.isPublic,
      },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "SYSTEM_SETTING_UPDATED",
      resourceType: "SystemSetting",
      resourceId: setting.id,
      ipAddress,
      userAgent,
      newValueJson: { key: body.key, value: body.value },
    });

    return successResponse({ setting });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to update system setting", "SERVER_ERROR", 500);
  }
}
