import { PreloadStatus } from "@/components/app/preload-status";
import { Skeleton } from "@/components/ui/skeleton";

export function PageFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading this view" />
      <div className="grid gap-3">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

export function DashboardFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading dashboard" />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
      <Skeleton className="h-28" />
    </div>
  );
}

export function ResumeFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading resume" />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
        <Skeleton className="h-20 rounded-none" />
      </div>
      <Skeleton className="h-48" />
      <Skeleton className="h-72" />
    </div>
  );
}

export function AnalysesFallback() {
  return (
    <div className="grid gap-4" aria-busy="true">
      <PreloadStatus label="Loading analyses" />
      <Skeleton className="h-11 max-w-md" />
      <Skeleton className="h-72" />
    </div>
  );
}

export function PipelineFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading pipeline" />
      <Skeleton className="h-40" />
      <div className="grid gap-3 md:grid-cols-4">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

export function SettingsFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading settings" />
      <Skeleton className="h-48" />
      <Skeleton className="h-40" />
      <Skeleton className="h-36" />
    </div>
  );
}

export function AnalysisDetailFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading opening" />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="grid flex-1 gap-3">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <Skeleton className="h-16 w-full max-w-3xl" />
        </div>
        <Skeleton className="h-24 w-24" />
      </div>
      <Skeleton className="h-32" />
      <Skeleton className="h-72" />
    </div>
  );
}

export function CompareFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <PreloadStatus label="Loading comparison" />
      <Skeleton className="h-12" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
