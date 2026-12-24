import { PreloadStatus } from "@/components/app/preload-status";

export function LandingSkeleton() {
  return (
    <div className="landing-home" aria-busy="true">
      <div className="landing-shell">
        <div className="landing-skeleton-header">
          <span className="landing-skeleton-block landing-skeleton-brand" />
          <span className="landing-skeleton-block landing-skeleton-nav" />
          <span className="landing-skeleton-block landing-skeleton-cta" />
        </div>
        <div className="landing-skeleton-hero">
          <div>
            <PreloadStatus label="Loading jobfitAI" />
            <span className="landing-skeleton-block landing-skeleton-title" />
            <span className="landing-skeleton-block landing-skeleton-title landing-skeleton-title-short" />
            <span className="landing-skeleton-block landing-skeleton-line" />
            <span className="landing-skeleton-block landing-skeleton-line" />
            <span className="landing-skeleton-block landing-skeleton-search" />
          </div>
          <span className="landing-skeleton-block landing-skeleton-visual" />
        </div>
      </div>
    </div>
  );
}
