"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLinkStatus } from "next/link";
import { FileUser, Kanban, Keyboard, LayoutDashboard, ScrollText, Settings } from "lucide-react";
import { TourButton, WorkspaceTour } from "@/components/app/product-tour";
import { Spinner } from "@/components/ui/spinner";
import { AppHotkeys } from "@/components/app/app-hotkeys";
import { HotkeyLabel } from "@/components/app/hotkey-label";
import { NavIntentProvider, useNavIntent } from "@/components/app/nav-intent";
import { RouteShell } from "@/components/app/route-shell";
import { BrandMark } from "@/components/brand/brand-mark";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
import { appNavRoutes, appNavTitle, isWorkspacePendingHref } from "@/lib/app-routes";

const icons = {
  "/dashboard": LayoutDashboard,
  "/pipeline": Kanban,
  "/resume": FileUser,
  "/analyses": ScrollText,
  "/settings": Settings,
} as const;

function NavHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`ml-auto size-1.5 rounded-full bg-primary transition-opacity ${pending ? "opacity-100" : "opacity-0"}`}
    />
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Y";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function AppNav() {
  const router = useRouter();
  const { shownPath, begin } = useNavIntent();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {appNavRoutes.map((route) => {
        const Icon = icons[route.href];
        const active = shownPath === route.href || shownPath.startsWith(`${route.href}/`);
        return (
          <SidebarMenuItem key={route.href}>
            <SidebarMenuButton
              asChild
              isActive={active}
              tooltip={route.nav}
              className="h-10 rounded-xl"
            >
              <Link
                href={route.href}
                prefetch={true}
                aria-current={active ? "page" : undefined}
                onPointerEnter={() => {
                  router.prefetch(route.href, { kind: "full" });
                }}
                onPointerDown={(event) => {
                  if (isPlainLeftClick(event)) begin(route.href);
                }}
                onClick={(event) => {
                  if (isPlainLeftClick(event)) begin(route.href);
                  if (isMobile) setOpenMobile(false);
                }}
                onNavigate={() => begin(route.href)}
              >
                <Icon />
                <span>{route.nav}</span>
                <NavHint />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function AppHeader() {
  const { shownPath, pending } = useNavIntent();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-6">
      <SidebarTrigger className="md:hidden" aria-label="Open menu" data-tour="menu" />
      <p className="text-sm font-medium">{appNavTitle(shownPath)}</p>
      {pending ? <Spinner className="text-primary" /> : null}
      <div className="ml-auto flex items-center gap-2">
        <TourButton />
        <Button
          type="button"
          variant="ghost"
          className="hidden h-9 gap-2 px-2 text-muted-foreground sm:inline-flex"
          data-tour="shortcuts"
          onClick={() => {
            window.dispatchEvent(new Event("jobfit:shortcuts"));
          }}
          aria-label="Keyboard shortcuts"
        >
          <Keyboard />
          <HotkeyLabel hotkey="?" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}

function AppMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { pending } = useNavIntent();
  const showPending = Boolean(pending && pending !== pathname && isWorkspacePendingHref(pending));

  return (
    <div
      id="content"
      tabIndex={-1}
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none md:px-8 md:py-8"
      aria-busy={showPending}
    >
      <div hidden={showPending}>{children}</div>
      {showPending && pending ? <RouteShell href={pending} /> : null}
    </div>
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
      <NavIntentProvider>
        <SidebarProvider>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-xl focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <Sidebar collapsible="icon" className="border-r border-sidebar-border" data-tour="nav">
            <SidebarHeader className="gap-3 px-3 py-4">
              <BrandMark href="/dashboard" className="px-1" />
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
              <div className="sidebar-account" data-tour="account">
                <Avatar>
                  <AvatarFallback className="bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">
                    {initials(name)}
                  </AvatarFallback>
                </Avatar>
                <div className="sidebar-account-copy">
                  <p>{name}</p>
                  <small>Workspace</small>
                </div>
              </div>
              <SignOutButton />
            </SidebarFooter>
            <SidebarRail />
          </Sidebar>
          <SidebarInset className="bg-background">
            <AppHotkeys />
            <WorkspaceTour />
            <AppHeader />
            <AppMain>{children}</AppMain>
          </SidebarInset>
        </SidebarProvider>
      </NavIntentProvider>
    </TooltipProvider>
  );
}
