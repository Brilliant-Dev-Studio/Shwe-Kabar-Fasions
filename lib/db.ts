import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & { gwPool?: Pool };

export function publicDbError(error: unknown) {
  const message = error instanceof Error ? error.message : "Database request failed";
  return message
    .replace(/postgresql:\/\/\S+/gi, "[redacted]")
    .replace(/npg_[A-Za-z0-9]+/g, "[redacted]");
}

export function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!globalForDb.gwPool) {
    globalForDb.gwPool = new Pool({
      connectionString,
      max: 5,
    });
  }
  return globalForDb.gwPool;
}
