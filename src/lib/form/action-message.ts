type ActionLike = {
  serverError?: string;
  validationErrors?: unknown;
};

export function actionMessage(result: ActionLike | undefined) {
  if (!result) return null;
  if (result.serverError) return result.serverError;
  if (!result.validationErrors || typeof result.validationErrors !== "object") {
    return null;
  }

  const errors = result.validationErrors as {
    _errors?: string[];
    formErrors?: string[];
    fieldErrors?: Record<string, string[] | undefined>;
  };

  if (errors.formErrors?.[0]) return errors.formErrors[0];
  if (errors._errors?.[0]) return errors._errors[0];

  for (const value of Object.values(errors.fieldErrors ?? errors)) {
    if (Array.isArray(value) && typeof value[0] === "string") return value[0];
    if (value && typeof value === "object" && "_errors" in value) {
      const nested = (value as { _errors?: string[] })._errors?.[0];
      if (nested) return nested;
    }
  }
  return "Check the form and try again.";
}
