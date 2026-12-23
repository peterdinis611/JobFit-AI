import { actionMessage } from "@/lib/form/action-message";

export type FormActionState = {
  serverError?: string;
  validationErrors?: unknown;
  data?: { notice?: string; ok?: boolean };
  fields?: Record<string, string>;
  attempt?: number;
};

export function toFormActionState(result: {
  serverError?: string;
  validationErrors?: unknown;
  data?: { notice?: string; ok?: boolean };
} | undefined): FormActionState {
  if (!result) return {};
  return {
    serverError: result.serverError,
    validationErrors: result.validationErrors,
    data: result.data,
  };
}

export function formActionMessage(state: FormActionState) {
  return actionMessage(state);
}
