import Link from "next/link";
import { cn } from "cn";

export function BrandMark({
  href = "/",
  className,
  tone = "app",
}: {
  href?: string;
  className?: string;
  tone?: "app" | "landing" | "inverse";
}) {
  const inverse = tone === "inverse";

  return (
    <Link
      href={href}
      prefetch={true}
      className={cn(
        "flex items-center gap-2.5 font-semibold tracking-[-0.04em] no-underline focus-visible:ring-3 focus-visible:outline-none",
        inverse
          ? "text-white focus-visible:ring-white/40"
          : "text-primary focus-visible:ring-primary/40",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-8 place-items-center rounded-xl text-[12px] font-semibold",
          inverse ? "bg-white text-[#1f5eff]" : "bg-primary text-primary-foreground",
        )}
      >
        jf
      </span>
      <span className="group-data-[collapsible=icon]:hidden">jobfitAI</span>
    </Link>
  );
}
