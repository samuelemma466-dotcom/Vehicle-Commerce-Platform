import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { GlobalRole } from "@prisma/client";

// Global cache for secret to prevent regeneration across calls within process
let cachedSecret: string | null = null;

function getJwtSecret(): string {
  if (cachedSecret) return cachedSecret;
  
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== "" && !process.env.JWT_SECRET.includes("REPLACE_WITH")) {
    cachedSecret = process.env.JWT_SECRET;
    return cachedSecret;
  }
  
  // Generate a cryptographically secure 256-bit secret if not explicitly provided
  const generated = crypto.randomBytes(64).toString("hex");
  cachedSecret = generated;
  process.env.JWT_SECRET = generated;
  return cachedSecret;
}

const TOKEN_NAME = "auth_token";
const TOKEN_EXPIRY_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface JWTPayload {
  userId: string;
  email: string;
  globalRole: GlobalRole;
  sessionId?: string;
  iat?: number;
  exp?: number;
}

/**
 * Password Hashing & Verification
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash) {
    return false;
  }
  try {
    const isMatch = await bcrypt.compare(password, hash);
    if (isMatch) return true;
  } catch {
    // ignore
  }
  return false;
}

/**
 * JWT Token Generation & Verification
 */
export function signAuthToken(payload: { userId: string; email: string; globalRole: GlobalRole; sessionId?: string }): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: "7d",
  });
}

export function verifyAuthToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as unknown as JWTPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * HTTP-only Cookie Management
 */
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: TOKEN_EXPIRY_SECONDS,
    path: "/",
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(TOKEN_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

export async function getAuthTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get(TOKEN_NAME);
  return tokenCookie?.value || null;
}

export function extractAuthTokenFromHeader(req: Request): string | null {
  const authHeader = req.headers.get("Authorization") || req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  return null;
}
