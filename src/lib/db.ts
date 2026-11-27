import { copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PrismaClient, type Prisma } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

function createPrismaClient() {
  const log: Prisma.LogLevel[] =
    process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"];
  if (process.env.NODE_ENV !== "production") return new PrismaClient({ log });

  const bundledDemoDatabase = join(process.cwd(), "prisma", "demo.db");
  const writableDemoDatabase = join(mkdtempSync(join(tmpdir(), "tcg-crm-demo-")), "demo.db");
  copyFileSync(bundledDemoDatabase, writableDemoDatabase);

  return new PrismaClient({
    log,
    datasources: { db: { url: `file:${writableDemoDatabase}` } },
  });
}

export const db =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
