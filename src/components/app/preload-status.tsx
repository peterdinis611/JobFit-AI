import { Spinner } from "@/components/ui/spinner";

export function PreloadStatus({
  label = "Loading",
}: {
  label?: string;
}) {
  return (
    <div
      className="flex items-center gap-2 text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <Spinner className="text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function PreloadScreen({
  label = "Loading",
}: {
  label?: string;
}) {
  return (
    <div className="grid min-h-svh place-items-center bg-background px-4" aria-busy="true">
      <PreloadStatus label={label} />
    </div>
  );
}
