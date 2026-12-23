import { createSafeActionClient } from "next-safe-action";
import { getUser } from "@/lib/auth";
import { isDatabaseError } from "@/lib/db-retry";

export const actionClient = createSafeActionClient({
  handleServerError(error) {
    console.error("Action error:", error);
    if (isDatabaseError(error)) {
      return "The workspace could not reach the database. Try again in a moment.";
    }
    return error instanceof Error ? error.message : "Something went wrong.";
  },
});

export const authAction = actionClient.use(async ({ next }) => {
  const user = await getUser();
  if (!user) {
    throw new Error("Sign in to continue.");
  }
  return next({ ctx: { user } });
});
