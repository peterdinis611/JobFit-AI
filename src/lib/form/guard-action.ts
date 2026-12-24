import {
  CONNECTION_TIMEOUT_MESSAGE,
  isConnectionError,
  isNextControlFlowError,
} from "@/lib/connection-error";
import type { FormActionState } from "@/lib/form/action-state";

function connectionState(prev: unknown): FormActionState {
  const previous =
    prev && typeof prev === "object" ? (prev as FormActionState) : ({} as FormActionState);
  return {
    ...previous,
    serverError: CONNECTION_TIMEOUT_MESSAGE,
    attempt: (previous.attempt ?? 0) + 1,
  };
}

export function guardFormAction<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  return async (...args) => {
    try {
      return await action(...args);
    } catch (error) {
      if (isNextControlFlowError(error)) throw error;
      if (isConnectionError(error) && args.length >= 2) {
        return connectionState(args[0]) as R;
      }
      throw error;
    }
  };
}
