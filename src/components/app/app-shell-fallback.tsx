import { PreloadStatus } from "@/components/app/preload-status";
import { Skeleton } from "@/components/ui/skeleton";

export function AppShellFallback() {
  return (
    <div className="grid min-h-svh md:grid-cols-[16rem_minmax(0,1fr)]" aria-busy="true">
      <aside className="hidden bg-sidebar p-4 md:block">
        <Skeleton className="h-8 w-28 bg-sidebar-accent" />
        <div className="mt-8 grid gap-2">
          <Skeleton className="h-10 bg-sidebar-accent" />
          <Skeleton className="h-10 bg-sidebar-accent" />
          <Skeleton className="h-10 bg-sidebar-accent" />
          <Skeleton className="h-10 bg-sidebar-accent" />
          <Skeleton className="h-10 bg-sidebar-accent" />
        </div>
      </aside>
      <div className="grid gap-6 px-4 py-6 md:px-8 md:py-8">
        <PreloadStatus label="Opening workspace" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
