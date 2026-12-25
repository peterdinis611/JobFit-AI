"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function LandingHeader({
  startHref = "/sign-up",
  accountHref = "/sign-in",
  accountLabel = "Sign in",
}: {
  startHref?: string;
  accountHref?: string;
  accountLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#how", label: "How it works" },
    { href: "#sample", label: "Sample fit" },
    { href: startHref, label: "Upload resume" },
  ];

  return (
    <header className="landing-enter relative z-30">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 py-5 md:px-8">
        <BrandMark className="shrink-0" />
        <nav
          className="hidden items-center gap-8 text-[15px] text-foreground md:flex"
          aria-label="Primary"
        >
          {links.map((link) =>
            link.href.startsWith("#") ? (
              <a
                key={link.href}
                href={link.href}
                className="no-underline transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className="no-underline transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className="rounded-xl border border-border bg-card text-foreground" />
          <Link
            href={accountHref}
            prefetch={true}
            className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-[15px] font-medium text-primary-foreground no-underline transition-colors hover:bg-[var(--primary-deep)] focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
          >
            {accountLabel}
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                className="rounded-xl border border-border bg-card text-foreground md:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-paper text-foreground">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="grid gap-1 px-4" aria-label="Mobile">
                {links.map((link) =>
                  link.href.startsWith("#") ? (
                    <a
                      key={link.href}
                      href={link.href}
                      className="flex min-h-11 items-center text-lg no-underline"
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={true}
                      className="flex min-h-11 items-center text-lg no-underline"
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ),
                )}
                <Link
                  href={accountHref}
                  prefetch={true}
                  className="flex min-h-11 items-center text-lg no-underline"
                  onClick={() => setOpen(false)}
                >
                  {accountLabel}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
