"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { LandingTourButton } from "@/components/app/product-tour";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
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
  const pathname = usePathname();
  const onHome = pathname === "/";

  function closeMenu() {
    setOpen(false);
  }

  function goToSection(href: string) {
    closeMenu();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
      history.replaceState(null, "", href);
    }, 220);
  }
  const links = [
    {
      href: onHome ? "#how" : "/#how",
      index: "01",
      label: "How it works",
      hint: "Three steps from resume to score",
    },
    {
      href: onHome ? "#sample" : "/#sample",
      index: "02",
      label: "Sample fit",
      hint: "A scored opening, side by side",
    },
    {
      href: startHref,
      index: "03",
      label: "Upload resume",
      hint:
        startHref === "/sign-up"
          ? "Save a PDF and check the next job"
          : "Open your workspace",
    },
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
          <LandingTourButton />
          <ThemeToggle className="rounded-xl border border-border bg-card text-foreground" />
          <Link
            href={accountHref}
            prefetch={true}
            data-tour="landing-account"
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
            <SheetContent
              side="right"
              showCloseButton={false}
              overlayClassName="landing-menu-overlay"
              className="landing-menu w-full max-w-none gap-0 border-0 bg-paper p-0 text-foreground sm:max-w-md sm:border-l sm:border-border"
            >
              <SheetHeader className="landing-menu-head">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="landing-menu-kicker">jobfitAI</p>
                    <SheetTitle className="landing-menu-title">Menu</SheetTitle>
                    <SheetDescription className="sr-only">
                      Landing page navigation
                    </SheetDescription>
                  </div>
                  <SheetClose asChild>
                    <Button
                      variant="outline"
                      size="icon-lg"
                      className="landing-menu-close rounded-xl"
                      aria-label="Close menu"
                    >
                      <X />
                    </Button>
                  </SheetClose>
                </div>
              </SheetHeader>
              <nav className="landing-menu-nav" aria-label="Mobile">
                {links.map((link) => {
                  const content = (
                    <>
                      <span className="landing-menu-index">{link.index}</span>
                      <span className="landing-menu-copy">
                        <span className="landing-menu-label">{link.label}</span>
                        <span className="landing-menu-hint">{link.hint}</span>
                      </span>
                    </>
                  );

                  return link.href.startsWith("#") ? (
                    <a
                      key={link.href}
                      href={link.href}
                      className="landing-menu-item"
                      onClick={(event) => {
                        event.preventDefault();
                        goToSection(link.href);
                      }}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={true}
                      className="landing-menu-item"
                      onClick={closeMenu}
                    >
                      {content}
                    </Link>
                  );
                })}
              </nav>
              <div className="landing-menu-foot">
                <Link
                  href={accountHref}
                  prefetch={true}
                  className="landing-menu-cta"
                  onClick={closeMenu}
                >
                  {accountLabel}
                </Link>
                {accountHref === "/sign-in" ? (
                  <p className="landing-menu-note">
                    No account yet?{" "}
                    <Link
                      href="/sign-up"
                      prefetch={true}
                      onClick={closeMenu}
                    >
                      Create one
                    </Link>
                  </p>
                ) : (
                  <p className="landing-menu-note">
                    Resume and the next job opening stay in this workspace.
                  </p>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
