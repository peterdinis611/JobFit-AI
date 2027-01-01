"use client";

import { RouteError } from "@/components/app/route-error";
import { useI18n } from "@/lib/i18n/provider";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { dict } = useI18n();
  return (
    <RouteError
      error={error}
      retry={retry}
      title={dict.extra.errPageTitle}
      description={dict.extra.errPageCopy}
    />
  );
}
