"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLinkStatus } from "next/link";
import { FileUser, Kanban, Keyboard, LayoutDashboard, ScrollText, Settings } from "@/components/icons";
import * as stylex from "@stylexjs/stylex";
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
import { color, radius } from "@/styles/tokens.stylex";

const icons = {
  "/dashboard": LayoutDashboard,
  "/pipeline": Kanban,
  "/resume": FileUser,
  "/analyses": ScrollText,
  "/settings": Settings,
} as const;

const styles = stylex.create({
  navHint: {
    marginLeft: "auto",
    width: "0.375rem",
    height: "0.375rem",
    borderRadius: 999,
    backgroundColor: color.primary,
    transitionProperty: "opacity",
  },
  navHintOn: {
    opacity: 1,
  },
  navHintOff: {
    opacity: 0,
  },
  navButton: {
    height: "2.5rem",
    borderRadius: radius.xl,
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    display: "flex",
    height: "3.5rem",
    alignItems: "center",
    gap: "0.5rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--background) 85%, transparent)",
    paddingInline: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    backdropFilter: "blur(12px)",
  },
  menuTrigger: {
    display: {
      default: "inline-flex",
      "@media (min-width: 768px)": "none",
    },
  },
  headerTitle: {
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  headerActions: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  shortcuts: {
    display: {
      default: "none",
      "@media (min-width: 640px)": "inline-flex",
    },
    height: "2.25rem",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: color.mutedForeground,
  },
  main: {
    marginInline: "auto",
    width: "100%",
    maxWidth: "72rem",
    flex: 1,
    paddingInline: {
      default: "1rem",
      "@media (min-width: 768px)": "2rem",
    },
    paddingBlock: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
    outline: "none",
  },
  sidebar: {
    borderRightWidth: 1,
    borderRightStyle: "solid",
    borderRightColor: color.sidebarBorder,
  },
  sidebarHeader: {
    gap: "0.75rem",
    paddingInline: "0.75rem",
    paddingBlock: "1rem",
  },
  brand: {
    paddingInline: "0.25rem",
  },
  sidebarFooter: {
    gap: "0.75rem",
  },
  avatarFallback: {
    backgroundColor: color.sidebarPrimary,
    fontSize: "0.75rem",
    fontWeight: 700,
    color: color.sidebarPrimaryForeground,
  },
  inset: {
    backgroundColor: color.background,
  },
  spinner: {
    color: color.primary,
  },
});

function NavHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      {...stylex.props(styles.navHint, pending ? styles.navHintOn : styles.navHintOff)}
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

  useEffect(() => {
    for (const route of appNavRoutes) {
      router.prefetch(route.href, { kind: "full" });
    }
  }, [router]);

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
              xstyle={styles.navButton}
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
    <header {...stylex.props(styles.header)}>
      <SidebarTrigger xstyle={styles.menuTrigger} aria-label="Open menu" data-tour="menu" />
      <p {...stylex.props(styles.headerTitle)}>{appNavTitle(shownPath)}</p>
      {pending ? <Spinner xstyle={styles.spinner} /> : null}
      <div {...stylex.props(styles.headerActions)}>
        <TourButton />
        <Button
          type="button"
          variant="ghost"
          xstyle={styles.shortcuts}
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
      {...stylex.props(styles.main)}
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
          <a href="#content" className="sr-only sr-only-focusable">
            Skip to content
          </a>
          <Sidebar collapsible="icon" xstyle={styles.sidebar} data-tour="nav">
            <SidebarHeader xstyle={styles.sidebarHeader}>
              <div className="sidebar-brand-row">
                <BrandMark href="/dashboard" xstyle={styles.brand} />
                <SidebarTrigger className="sidebar-collapse" />
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupContent>
                  <AppNav />
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter xstyle={styles.sidebarFooter}>
              <div className="sidebar-account" data-tour="account">
                <Avatar>
                  <AvatarFallback xstyle={styles.avatarFallback}>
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
          <SidebarInset xstyle={styles.inset}>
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
