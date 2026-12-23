# Shared layouts

## `src/app/layout.tsx`

### `src/app/layout.tsx`

```tsx
import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSonner } from "@/components/theme-sonner";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: "Fits — resume and job opening",
  description:
    "Fits compares your resume with a job opening and tells you whether they match.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased">
        <ThemeProvider>
          {children}
          <ThemeSonner />
        </ThemeProvider>
      </body>
    </html>
  );
}

```

## `src/app/(app)/layout.tsx`

### `src/app/(app)/layout.tsx`

```tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AppShellFallback } from "@/components/app-shell-fallback";
import { getProfile } from "@/db/queries";
import { ensureProfile, getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) redirect("/sign-in");
  const user = await getUser();
  if (!user) redirect("/sign-in");
  await ensureProfile(user.id, user.email?.split("@")[0] ?? "You");
  const profile = await getProfile(user.id);

  return (
    <AppShell name={profile.displayName || user.email || "You"}>{children}</AppShell>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  );
}

```

## `src/components/app-shell.tsx`

### `src/components/app-shell.tsx`

```tsx
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileUser, LayoutDashboard, ScrollText } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/resume", label: "Resume", icon: FileUser },
  { href: "/analyses", label: "Analyses", icon: ScrollText },
];

function AppNav() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {links.map((link) => {
        const Icon = link.icon;
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <SidebarMenuItem key={link.href}>
            <SidebarMenuButton
              asChild
              isActive={active}
              tooltip={link.label}
              className="h-10"
            >
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                }}
              >
                <Icon />
                <span>{link.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AppShell({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:bg-pink focus:px-3 focus:py-2 focus:text-navy"
        >
          Skip to content
        </a>
        <Sidebar collapsible="icon">
          <SidebarHeader className="gap-3 px-3 py-4">
            <BrandMark href="/dashboard" className="px-1 text-sidebar-foreground" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <AppNav />
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="gap-3">
            <Separator className="bg-sidebar-border" />
            <div className="px-2">
              <p className="truncate text-xs text-sidebar-foreground/70">{name}</p>
              <div className="mt-2">
                <SignOutButton />
              </div>
            </div>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="bg-background">
          <header className="flex h-14 items-center gap-2 border-b border-border px-4 md:px-6">
            <SidebarTrigger className="md:hidden" aria-label="Open menu" />
            <p className="text-sm text-muted-foreground md:hidden">Fits</p>
            <div className="ml-auto flex items-center gap-2">
              <p className="hidden text-sm text-muted-foreground md:block">
                Resume and job opening
              </p>
              <ThemeToggle />
            </div>
          </header>
          <div id="content" className="flex-1 px-4 py-6 md:px-8 md:py-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

```

## `src/components/landing-header.tsx`

### `src/components/landing-header.tsx`

```tsx
"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { href: "#fit", label: "Fit" },
  { href: "#steps", label: "Steps" },
  { href: "#next", label: "Next" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex items-center justify-between gap-4 px-5 pt-6 md:px-7 md:pt-7">
      <BrandMark />
      <nav className="hidden items-center gap-6 text-[15px] md:flex" aria-label="Primary">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="no-underline transition-colors hover:text-white focus-visible:ring-3 focus-visible:ring-pink/60 focus-visible:outline-none"
          >
            {link.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <ThemeToggle className="text-[#f9a3c0] hover:bg-[#212846] hover:text-white" />
        <Button
          asChild
          className="h-11 rounded-none bg-[#f9a3c0] px-4 text-[#1a2039] hover:bg-[#f9a3c0]/90"
        >
          <Link href="/sign-up">Upload resume</Link>
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-[#f9a3c0] hover:bg-[#212846] hover:text-white md:hidden"
              aria-label="Open menu"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-[#1a2039] text-[#f9a3c0]">
            <SheetHeader>
              <SheetTitle className="text-[#f9a3c0]">Menu</SheetTitle>
            </SheetHeader>
            <nav className="grid gap-1 px-4" aria-label="Mobile">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="flex min-h-11 items-center text-lg no-underline"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/sign-in"
                className="flex min-h-11 items-center text-lg no-underline"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

```

## `src/components/auth-shell.tsx`

### `src/components/auth-shell.tsx`

```tsx
import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <main className="relative grid min-h-svh place-items-center bg-[#1a2039] px-5 py-10 text-[#f9a3c0]">
      <div className="absolute top-5 right-5">
        <ThemeToggle className="text-[#f9a3c0] hover:bg-[#212846] hover:text-white" />
      </div>
      <Card className="w-full max-w-[420px] bg-paper text-navy dark:bg-card dark:text-card-foreground">
        <CardHeader>
          <BrandMark invert />
          <CardTitle className="mt-4 text-2xl tracking-[-0.04em]">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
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
        </CardContent>
      </Card>
      <Link href="/" className="sr-only">
        Back home
      </Link>
    </main>
  );
}

```

## `src/components/brand-mark.tsx`

### `src/components/brand-mark.tsx`

```tsx
import Link from "next/link";
import { cn } from "cn";

export function BrandMark({
  href = "/",
  className,
  invert = false,
}: {
  href?: string;
  className?: string;
  invert?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "mark focus-visible:ring-3 focus-visible:ring-pink/60 focus-visible:outline-none",
        invert && "text-foreground",
        className,
      )}
    >
      <span className={cn("mark-glyph", invert && "bg-navy text-pink")}>F</span>
      <span className="group-data-[collapsible=icon]:hidden">Fits</span>
    </Link>
  );
}

```

## `src/components/theme-toggle.tsx`

### `src/components/theme-toggle.tsx`

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

function useMounted() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={`transition-transform duration-300 hover:rotate-12 ${className ?? ""}`}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

```

## `src/components/theme-provider.tsx`

### `src/components/theme-provider.tsx`

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}

```
