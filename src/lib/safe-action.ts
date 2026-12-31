import { createSafeActionClient } from "next-safe-action";
import { getUser } from "@/lib/auth";
import { isDatabaseError } from "@/lib/db-retry";
import { RateLimitError } from "@/lib/rate-limit";
import { publicErrorMessage } from "@/lib/public-error";
import { isExpectedActionError } from "@/lib/resume/errors";

export const actionClient = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof Error && isExpectedActionError(error.message)) {
      console.error("Action error:", error.message);
    } else {
      console.error("Action error:", error);
    }
    if (error instanceof RateLimitError) {
      return error.message;
    }
    if (isDatabaseError(error)) {
      return "The workspace could not reach the database. Try again in a moment.";
    }
    if (error instanceof Error && error.message.startsWith("NEXT_REDIRECT")) {
      return error.message;
    }
    if (error instanceof Error && error.message) {
      return publicErrorMessage(error.message, "Something went wrong.");
    }
    return "Something went wrong.";
  },
});

export const authAction = actionClient.use(async ({ next }) => {
  const user = await getUser();
  if (!user) {
    throw new Error("Sign in to continue.");
  }
  return next({ ctx: { user } });
});
