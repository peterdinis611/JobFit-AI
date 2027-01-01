import { sql } from "drizzle-orm";
import { getDb } from "@/server/db";
import { isRecordId } from "@/lib/record-id";

export type UserDb = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

export function assertUserId(userId: string) {
  if (!isRecordId(userId)) {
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
