import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function databaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ""
  );
}

export function isDatabaseConfigured() {
  return Boolean(databaseUrl());
}

function createDb() {
  const url = databaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return drizzle(
    postgres(url, {
      prepare: false,
      fetch_types: false,
      max: 10,
      idle_timeout: 20,
      max_lifetime: 60 * 10,
      connect_timeout: 5,
    }),
    { schema },
  );
}

const globalForDb = globalThis as typeof globalThis & {
  stopaDb?: ReturnType<typeof createDb>;
};

export function getDb() {
  if (!globalForDb.stopaDb) globalForDb.stopaDb = createDb();
  return globalForDb.stopaDb;
}
