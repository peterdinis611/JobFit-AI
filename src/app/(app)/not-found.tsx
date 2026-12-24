import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AppNotFound() {
  return (
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold tracking-[-0.04em]">This workspace page is not here</h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        The link may be incomplete, or the saved opening was removed. Open the history or start a new comparison.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="h-10">
          <Link href="/analyses" prefetch={true}>
            Analysis history
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href="/dashboard" prefetch={true}>
            Check an opening
          </Link>
        </Button>
      </div>
    </div>
  );
}
