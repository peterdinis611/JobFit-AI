"use client";

import { PreloadScreen } from "@/components/app/preload-status";
import { useI18n } from "@/lib/i18n/provider";

export default function AuthLoading() {
  const { dict } = useI18n();
  return <PreloadScreen label={dict.extra.openingAccount} />;
}
