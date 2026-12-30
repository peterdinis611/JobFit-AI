import { sql } from "drizzle-orm";
import { getDb } from "@/server/db";

const USER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type UserDb = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

export function assertUserId(userId: string) {
  if (!USER_ID.test(userId)) {
    throw new Error("Invalid user.");
  }
}

export async function withUserScope<T>(userId: string, run: (db: UserDb) => Promise<T>): Promise<T> {
  assertUserId(userId);
  const claims = JSON.stringify({ sub: userId, role: "authenticated" });

  return getDb().transaction(async (tx) => {
    await tx.execute(sql`select set_config('request.jwt.claim.sub', ${userId}, true)`);
    await tx.execute(sql`select set_config('request.jwt.claims', ${claims}, true)`);
    await tx.execute(sql`set local role authenticated`);
    return run(tx);
  });
}
