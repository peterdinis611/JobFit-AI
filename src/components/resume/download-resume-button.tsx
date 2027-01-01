"use client";

import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
});

export function DownloadResumeButton({
  filename,
  text,
}: {
  filename: string;
  text: string;
}) {
  const { dict } = useI18n();
  return (
    <Button
      type="button"
      variant="outline"
      xstyle={styles.tall}
      onClick={() => {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const base = filename.replace(/\.[^.]+$/, "") || "resume";
        link.href = url;
        link.download = `${base}.txt`;
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      {dict.extra.downloadText}
    </Button>
  );
}
