import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePlatformRole } from "@/lib/rbac";
import { successResponse, errorResponse } from "@/lib/api-response";
import { AppError } from "@/lib/errors";
import { GlobalRole, PaymentStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    await requirePlatformRole(req, [
      GlobalRole.SUPER_ADMIN,
      GlobalRole.PLATFORM_ADMIN,
      GlobalRole.PLATFORM_STAFF,
    ]);

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status as PaymentStatus;
    }

    if (search) {
      where.OR = [
        { gatewayReference: { contains: search, mode: "insensitive" } },
        { payment: { transaction: { reference: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const attempts = await prisma.paymentAttempt.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        payment: {
          include: {
            transaction: {
              include: {
                listing: { include: { vehicle: true } },
                buyerUser: { select: { id: true, email: true, profile: true } },
                sellerUser: { select: { id: true, email: true, profile: true } },
              },
            },
          },
        },
      },
      take: 50,
    });

    return successResponse({ attempts, count: attempts.length });
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    return errorResponse("Failed to fetch payments for admin audit", "SERVER_ERROR", 500);
  }
}
