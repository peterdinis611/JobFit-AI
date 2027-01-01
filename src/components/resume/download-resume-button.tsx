"use client";

import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";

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
      Download text
    </Button>
  );
}
