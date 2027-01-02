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

function poolSize(name: string, fallback: number) {
  const value = Number(process.env[name]);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(50, Math.max(2, Math.floor(value)));
}

function createClient(max: number) {
  const url = databaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return postgres(url, {
    prepare: false,
    fetch_types: false,
    max,
    idle_timeout: 20,
    max_lifetime: 60 * 10,
    connect_timeout: 5,
  });
}

function createDb() {
  return drizzle(createClient(poolSize("DATABASE_POOL_MAX", 20)), { schema });
}

function createRateLimitDb() {
  return drizzle(createClient(poolSize("RATE_LIMIT_POOL_MAX", 4)), { schema });
}

const globalForDb = globalThis as typeof globalThis & {
  stopaDb?: ReturnType<typeof createDb>;
  stopaRateLimitDb?: ReturnType<typeof createRateLimitDb>;
};

export function getDb() {
  if (!globalForDb.stopaDb) globalForDb.stopaDb = createDb();
  return globalForDb.stopaDb;
}

export function getRateLimitDb() {
  if (!globalForDb.stopaRateLimitDb) globalForDb.stopaRateLimitDb = createRateLimitDb();
  return globalForDb.stopaRateLimitDb;
}
