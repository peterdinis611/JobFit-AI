import type { ReactNode } from "react";
import Link from "next/link";
import { AuthAside } from "@/components/auth/auth-aside";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="relative grid min-h-svh bg-background text-foreground lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <AuthAside />
      <section className="relative grid place-items-center px-5 py-10">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[420px] rounded-2xl border border-border bg-card p-6 shadow-[0_18px_40px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <h1 className="mt-4 text-2xl tracking-[-0.04em] lg:mt-0">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          <div className="mt-6 grid gap-4">
            {!isSupabaseConfigured() ? (
              <Alert>
                <AlertTitle>Account is not connected</AlertTitle>
                <AlertDescription>
                  Supabase is not connected yet. Add the project keys to continue.
                </AlertDescription>
              </Alert>
            ) : (
              children
            )}
            <p className="text-sm text-muted-foreground">{footer}</p>
          </div>
        </div>
      </section>
      <Link href="/" prefetch={true} className="sr-only">
        Back home
      </Link>
    </main>
  );
}
