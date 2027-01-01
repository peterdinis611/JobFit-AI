"use client";

import { RouteError } from "@/components/app/route-error";
import { useI18n } from "@/lib/i18n/provider";

export default function AuthError({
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
      title={dict.extra.errAuthTitle}
      description={dict.extra.errAuthCopy}
      homeHref="/sign-in"
      homeLabel={dict.extra.errAuthHome}
    />
  );
}
