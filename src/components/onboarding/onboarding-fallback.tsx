import * as stylex from "@stylexjs/stylex";
import { PreloadStatus } from "@/components/app/preload-status";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  center: {
    display: "grid",
    placeItems: "center",
  },
});

export function OnboardingFallback() {
  return (
    <div {...sx("onboarding-home", styles.center)} aria-busy="true">
      <PreloadStatus label="Opening onboarding" />
    </div>
  );
}
