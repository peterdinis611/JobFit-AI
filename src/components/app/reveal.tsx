import type { ReactNode } from "react";
import { sx, type XStyle } from "@/lib/sx";

export function Reveal({
  children,
  className,
  xstyle,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  xstyle?: XStyle;
}) {
  return <div {...sx(className, xstyle)}>{children}</div>;
}
