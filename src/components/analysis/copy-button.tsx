"use client";

import { useEffect, useEffectEvent, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
});

export function CopyButton({ text, label }: { text: string; label: string }) {
  const { dict } = useI18n();
  const [copied, setCopied] = useState(false);
  const resetCopied = useEffectEvent(() => {
    setCopied(false);
  });

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => resetCopied(), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <Button
      type="button"
      variant="outline"
      xstyle={styles.tall}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          const field = document.createElement("textarea");
          field.value = text;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.left = "-9999px";
          document.body.append(field);
          field.select();
          const copied = document.execCommand("copy");
          field.remove();
          if (copied) setCopied(true);
        }
      }}
    >
      {copied ? dict.common.copied : label}
    </Button>
  );
}
