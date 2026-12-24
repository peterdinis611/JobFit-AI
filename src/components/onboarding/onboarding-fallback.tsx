import { PreloadStatus } from "@/components/app/preload-status";

export function OnboardingFallback() {
  return (
    <div className="onboarding-home grid place-items-center" aria-busy="true">
      <PreloadStatus label="Opening onboarding" />
    </div>
  );
}
