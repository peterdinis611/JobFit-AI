"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLinkStatus } from "next/link";
import { FileUser, Keyboard, LayoutDashboard, ScrollText, Settings } from "lucide-react";
import { AppHotkeys } from "@/components/app/app-hotkeys";
import { HotkeyLabel } from "@/components/app/hotkey-label";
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

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/resume", label: "Resume", icon: FileUser },
  { href: "/analyses", label: "Analyses", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`ml-auto size-1.5 rounded-full bg-primary transition-opacity ${pending ? "opacity-100" : "opacity-0"}`}
    />
  );
}

function pageTitle(pathname: string) {
  if (pathname.startsWith("/resume")) return "Resume";
  if (pathname.startsWith("/analyses")) return "Analyses";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Y";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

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
              className="h-10 rounded-xl"
            >
              <Link
                href={link.href}
                prefetch={true}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                }}
              >
                <Icon />
                <span>{link.label}</span>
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
  const pathname = usePathname();

  return (
    <header className="flex h-14 items-center gap-2 border-b border-border px-4 md:px-6">
      <SidebarTrigger className="md:hidden" aria-label="Open menu" />
      <p className="text-sm font-medium">{pageTitle(pathname)}</p>
      <div className="ml-auto flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          className="hidden h-9 gap-2 px-2 text-muted-foreground sm:inline-flex"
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
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-xl focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Sidebar collapsible="icon" className="border-r border-sidebar-border">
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
            <div className="sidebar-account">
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
          <AppHeader />
          <div id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
