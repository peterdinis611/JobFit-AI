"use client";

import { PreloadStatus } from "@/components/app/preload-status";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/onboarding/onboarding-fallback.stylex";

export function OnboardingFallback() {
  const { dict } = useI18n();
  return (
    <div {...sx("onboarding-home", styles.center)} aria-busy="true">
      <PreloadStatus label={dict.loading.onboarding} />
    </div>
  );
}
