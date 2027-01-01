"use client";

import * as stylex from "@stylexjs/stylex";
import { PreloadStatus } from "@/components/app/preload-status";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  center: {
    display: "grid",
    placeItems: "center",
  },
});

export function OnboardingFallback() {
  const { dict } = useI18n();
  return (
    <div {...sx("onboarding-home", styles.center)} aria-busy="true">
      <PreloadStatus label={dict.loading.onboarding} />
    </div>
  );
}
