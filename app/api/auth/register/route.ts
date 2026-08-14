import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, signAuthToken, setAuthCookie } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequestBody } from "@/lib/validation";
import { recordAuditLog, recordBusinessEvent } from "@/lib/services/audit.service";
import { ConflictError, AppError } from "@/lib/errors";

const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, "Email address is required")
      .email("Please provide a valid email address")
      .trim()
      .toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long"),
    fullName: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    phoneNumber: z.string().optional(),
    accountType: z.enum(["BUYER", "SELLER", "REGULAR_USER"]).optional(),
  })
  .refine(
    (data) => {
      const hasFullName = Boolean(data.fullName && data.fullName.trim().length >= 2);
      const hasFirstAndLast = Boolean(
        data.firstName && data.firstName.trim().length >= 1 &&
        data.lastName && data.lastName.trim().length >= 1
      );
      return hasFullName || hasFirstAndLast;
    },
    {
      message: "Please provide your full legal name (or both first and last names)",
      path: ["fullName"],
    }
  );

export async function POST(req: NextRequest) {
  try {
    const body = await validateRequestBody(req, registerSchema);

    // Normalize name fields
    let firstName = body.firstName?.trim() || "";
    let lastName = body.lastName?.trim() || "";

    if (!firstName || !lastName) {
      const rawFullName = (body.fullName || "").trim();
      const parts = rawFullName.split(/\s+/).filter(Boolean);
      if (parts.length > 0) {
        firstName = firstName || parts[0];
        lastName = lastName || (parts.slice(1).join(" ") || parts[0]);
      } else {
        firstName = "Platform";
        lastName = "User";
      }
    }

    // Normalize phone number (null if empty/undefined)
    const rawPhone = (body.phoneNumber || body.phone || "").trim();
    const normalizedPhone = rawPhone.length > 0 ? rawPhone : null;

    // Check existing email
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      throw new ConflictError("An account with this email address already exists");
    }

    // Check existing phone if provided
    if (normalizedPhone) {
      const existingPhoneProfile = await prisma.userProfile.findFirst({
        where: { phoneNumber: normalizedPhone },
      });
      if (existingPhoneProfile) {
        throw new ConflictError("An account with this phone number already exists");
      }
    }

    const passwordHash = await hashPassword(body.password);

    // Create user and profile in transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: body.email,
          passwordHash,
          profile: {
            create: {
              firstName,
              lastName,
              phoneNumber: normalizedPhone,
            },
          },
        },
        include: {
          profile: true,
        },
      });

      // Default role assignment
      const regularRole = await tx.role.findUnique({ where: { code: "REGULAR_USER" } });
      if (regularRole) {
        await tx.userRoleAssignment.create({
          data: {
            userId: newUser.id,
            roleId: regularRole.id,
          },
        });
      }

      return newUser;
    });

    // Sign Auth Token & set HTTP-only cookie
    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      globalRole: user.globalRole,
    });

    await setAuthCookie(token);

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    await recordBusinessEvent({
      eventName: "UserRegistered",
      entityType: "User",
      entityId: user.id,
      actorUserId: user.id,
      payloadJson: { email: user.email, role: user.globalRole, accountType: body.accountType || "BUYER" },
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "USER_REGISTERED",
      resourceType: "User",
      resourceId: user.id,
      ipAddress,
      userAgent,
    });

    return successResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          globalRole: user.globalRole,
          status: user.status,
          profile: user.profile,
        },
        token,
      },
      201
    );
  } catch (error: any) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.statusCode, error.details);
    }
    // Handle Prisma unique constraint violations gracefully
    if (error?.code === "P2002") {
      const target = error.meta?.target;
      const field = Array.isArray(target) ? target.join(", ") : "email or phone";
      return errorResponse(
        `An account with this ${field} already exists`,
        "CONFLICT",
        409
      );
    }
    console.error("Register Error:", error);
    return errorResponse("Internal server error during user registration", "SERVER_ERROR", 500);
  }
}
