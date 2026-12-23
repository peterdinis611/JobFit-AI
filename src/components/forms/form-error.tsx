import { Alert, AlertDescription } from "@/components/ui/alert";
import { actionMessage } from "@/lib/form/action-message";

export function FormError({
  result,
  fallback,
}: {
  result?: { serverError?: string; validationErrors?: unknown; data?: unknown };
  fallback?: string | null;
}) {
  const message = actionMessage(result) ?? fallback;
  if (!message) return null;
  return (
    <Alert variant="destructive">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
