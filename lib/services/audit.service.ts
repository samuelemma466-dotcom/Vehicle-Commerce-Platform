import { prisma } from "@/lib/prisma";
import { SecuritySeverity } from "@prisma/client";

export async function recordAuditLog(params: {
  actorUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  oldValueJson?: any;
  newValueJson?: any;
}) {
  try {
    return await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId || null,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
        oldValueJson: params.oldValueJson ?? undefined,
        newValueJson: params.newValueJson ?? undefined,
      },
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}

export async function recordBusinessEvent(params: {
  eventName: string;
  entityType: string;
  entityId: string;
  actorUserId?: string | null;
  payloadJson?: any;
}) {
  try {
    return await prisma.businessEvent.create({
      data: {
        eventName: params.eventName,
        entityType: params.entityType,
        entityId: params.entityId,
        actorUserId: params.actorUserId || null,
        payloadJson: params.payloadJson ?? {},
      },
    });
  } catch (error) {
    console.error("Failed to write business event:", error);
  }
}

export async function recordSecurityEvent(params: {
  userId?: string | null;
  eventType: string;
  severity?: SecuritySeverity;
  detailsJson?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    return await prisma.securityEvent.create({
      data: {
        userId: params.userId || null,
        eventType: params.eventType,
        severity: params.severity || SecuritySeverity.MEDIUM,
        detailsJson: params.detailsJson ?? {},
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
      },
    });
  } catch (error) {
    console.error("Failed to write security event:", error);
  }
}
