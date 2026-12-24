import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CompareNotFound() {
  return (
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold tracking-[-0.04em]">This comparison is not here</h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        One of the openings is missing, or the link is incomplete. Open the history and pick two saved results.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="h-10">
          <Link href="/analyses" prefetch={true}>
            Analysis history
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href="/analyses/compare" prefetch={true}>
            Compare openings
          </Link>
        </Button>
      </div>
    </div>
  );
}
