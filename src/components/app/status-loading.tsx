import { BrandMark } from "@/components/brand/brand-mark";

export function StatusLoading({
  code,
  label,
}: {
  code: string;
  label: string;
}) {
  return (
    <div className="miss-screen grid min-h-svh place-items-center px-4 py-10" aria-busy="true">
      <div className="miss-panel miss-card w-full max-w-lg p-6 md:p-8">
        <span className="miss-scan" aria-hidden />
        <div className="miss-rise">
          <BrandMark />
        </div>
        <p className="miss-code miss-stamp mt-8">{code}</p>
        <div className="miss-rise miss-rise-2 mt-4 flex items-center gap-4">
          <StatusSpinner />
          <p className="text-sm leading-relaxed text-muted-foreground" role="status" aria-live="polite">
            {label}
          </p>
        </div>
        <div className="miss-rise miss-rise-3 mt-2 grid gap-3" aria-hidden="true">
          <span className="status-ghost status-ghost-title" />
          <span className="status-ghost status-ghost-copy" />
          <span className="status-ghost status-ghost-copy-short" />
        </div>
        <div className="miss-rise miss-rise-4 mt-6 flex flex-wrap gap-3" aria-hidden="true">
          <span className="status-ghost status-ghost-action" />
          <span className="status-ghost status-ghost-action" />
        </div>
      </div>
    </div>
  );
}

function StatusSpinner() {
  return (
    <span className="status-orbit" aria-hidden="true">
      <span className="status-orbit-square" />
      <span className="status-orbit-spin">
        <span className="status-orbit-arc" />
      </span>
      <span className="status-orbit-spin status-orbit-spin-slow">
        <span className="status-orbit-bead" />
      </span>
    </span>
  );
}
