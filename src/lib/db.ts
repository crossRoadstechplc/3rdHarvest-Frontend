import "server-only";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// App runtime uses the POOLED Neon connection (DATABASE_URL, "-pooler" host).
// Migrations use DATABASE_URL_UNPOOLED via prisma.config.ts.
// Per Neon's guidance for Vercel: node-postgres Pool + attachDatabasePool
// (Fluid compute closes idle clients before the function suspends).

const globalForDb = globalThis as unknown as { prisma?: PrismaClient; pool?: Pool };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Run `neon env pull` or copy .env.example to .env.");
  }
  // pg treats sslmode=require as verify-full today; say so explicitly so it
  // stays that strict when pg v9 switches "require" to weaker libpq semantics.
  const url = new URL(connectionString);
  url.searchParams.set("sslmode", "verify-full");
  const pool = globalForDb.pool ?? new Pool({ connectionString: url.toString() });
  globalForDb.pool = pool;
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

export const db = globalForDb.prisma ?? createClient();

// Reuse one client across hot reloads in development
if (process.env.NODE_ENV !== "production") globalForDb.prisma = db;
