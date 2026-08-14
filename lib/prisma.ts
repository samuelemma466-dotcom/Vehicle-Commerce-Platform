import { PrismaClient } from "@prisma/client";
import { createMockPrismaClient } from "./mock-store";

// Global declaration to prevent multiple PrismaClient instances in development
const globalForPrisma = globalThis as unknown as {
  prisma: any;
};

function getDatabaseUrl(): string | null {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== "" && !process.env.DATABASE_URL.includes("USER:PASSWORD")) {
    return process.env.DATABASE_URL;
  }

  const user = process.env.SQL_USER || process.env.SQL_ADMIN_USER;
  const password = process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD;
  const host = process.env.SQL_HOST;
  const dbName = process.env.SQL_DB_NAME;

  if (user && password && host && dbName) {
    const constructedUrl = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@localhost:5432/${encodeURIComponent(dbName)}?host=${encodeURIComponent(host)}`;
    process.env.DATABASE_URL = constructedUrl;
    return constructedUrl;
  }

  return null;
}

function getPrismaInstance(): any {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const databaseUrl = getDatabaseUrl();

  // If no database credentials or connection string are available, fallback to mock store
  if (!databaseUrl) {
    const mockClient = createMockPrismaClient();
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = mockClient;
    }
    return mockClient;
  }

  try {
    const client = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = client;
    }
    return client;
  } catch (error) {
    console.warn("Failed to initialize PostgreSQL Prisma client, using in-memory mock store:", error);
    const mockClient = createMockPrismaClient();
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = mockClient;
    }
    return mockClient;
  }
}

export const prisma = getPrismaInstance() as unknown as PrismaClient;
export default prisma;
