"use client";

import { ProgressStatus } from "@/components/app/progress-status";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { styles as fallbackStyles } from "@/styles/components/onboarding/onboarding-fallback.stylex";
import { styles } from "@/styles/components/onboarding/onboarding.stylex";

export function OnboardingFallback() {
  const { dict } = useI18n();
  return (
    <div {...sx("onboarding-home", styles.home, fallbackStyles.center)} aria-busy="true" aria-live="polite" data-view-loading="true">
      <ProgressStatus title={dict.loading.onboarding} detail={dict.loading.viewDetail} />
    </div>
  );
}
