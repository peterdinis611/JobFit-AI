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
import { NavigationFeedback } from "@/components/app/navigation-feedback";
import { RouteShell } from "@/components/app/route-shell";
import { BrandMark } from "@/components/brand/brand-mark";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { fill } from "@/lib/i18n/config";
import { navTitle } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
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
import { appNavRoutes, isWorkspacePendingHref } from "@/lib/app-routes";
import { styles } from "@/styles/components/app/app-shell.stylex";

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
      {...stylex.props(styles.navHint, pending ? styles.navHintOn : styles.navHintOff)}
    />
  );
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
  const { dict } = useI18n();
  const router = useRouter();
  const { shownPath, begin } = useNavIntent();
  const { isMobile, setOpenMobile } = useSidebar();
  const labels = {
    "/dashboard": dict.nav.dashboard,
    "/pipeline": dict.nav.pipeline,
    "/resume": dict.nav.resume,
    "/analyses": dict.nav.analyses,
    "/settings": dict.nav.settings,
  } as const;

  useEffect(() => {
    for (const route of appNavRoutes) {
      router.prefetch(route.href, { kind: "full" });
    }
  }, [router]);

  return (
    <nav aria-label={dict.nav.workspaceNav}>
    <SidebarMenu>
      {appNavRoutes.map((route) => {
        const Icon = icons[route.href];
        const label = labels[route.href];
        const active = shownPath === route.href || shownPath.startsWith(`${route.href}/`);
        return (
          <SidebarMenuItem key={route.href}>
            <SidebarMenuButton
              asChild
              isActive={active}
              tooltip={label}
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
                <span>{label}</span>
                <NavHint />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
    </nav>
  );
}

function AppHeader() {
  const { dict } = useI18n();
  const { shownPath, pending } = useNavIntent();

  return (
    <header {...stylex.props(styles.header)}>
      <SidebarTrigger xstyle={styles.menuTrigger} aria-label={dict.nav.openMenu} data-tour="menu" />
      <p {...stylex.props(styles.headerTitle)}>{navTitle(dict, shownPath)}</p>
      {pending ? (
        <span {...stylex.props(styles.headerLoading)}>
          <Spinner xstyle={styles.spinner} />
          {fill(dict.nav.loading, { name: navTitle(dict, pending) })}
        </span>
      ) : null}
      {pending ? <span className="nav-progress" aria-hidden="true" /> : null}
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
          aria-label={dict.nav.shortcuts}
        >
          <Keyboard />
          <HotkeyLabel hotkey="?" />
        </Button>
        <LanguageSwitcher />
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
  account,
  children,
}: {
  account: ReactNode;
  children: ReactNode;
}) {
  const { dict } = useI18n();
  return (
    <TooltipProvider>
      <NavIntentProvider>
        <SidebarProvider>
          <a href="#content" className="sr-only sr-only-focusable">
            {dict.nav.skip}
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
              {account}
              <SignOutButton />
            </SidebarFooter>
            <SidebarRail />
          </Sidebar>
          <SidebarInset xstyle={styles.inset}>
            <AppHotkeys />
            <NavigationFeedback />
            <WorkspaceTour />
            <AppHeader />
            <AppMain>{children}</AppMain>
          </SidebarInset>
        </SidebarProvider>
      </NavIntentProvider>
    </TooltipProvider>
  );
}
