"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "@/components/icons";
import { useState } from "react";
import { LandingTourButton } from "@/components/app/product-tour";
import { BrandMark } from "@/components/brand/brand-mark";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { sx } from "@/lib/sx";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  header: {
    position: "relative",
    zIndex: 30,
  },
  bar: {
    marginInline: "auto",
    display: "flex",
    maxWidth: "1240px",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    paddingInline: {
      default: "1.25rem",
      "@media (min-width: 768px)": "2rem",
    },
    paddingBlock: "1.25rem",
  },
  shrink: {
    flexShrink: 0,
  },
  nav: {
    display: {
      default: "none",
      "@media (min-width: 768px)": "flex",
    },
    alignItems: "center",
    gap: "2rem",
    fontSize: "15px",
    color: color.foreground,
  },
  navLink: {
    textDecoration: "none",
    color: {
      default: "inherit",
      ":hover": color.primary,
    },
    transitionProperty: "color",
    transitionDuration: "150ms",
    outline: "none",
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  actions: {
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    gap: "0.5rem",
  },
  theme: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    color: color.foreground,
  },
  account: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    borderRadius: radius.xl,
    backgroundColor: {
      default: color.primary,
      ":hover": "var(--primary-deep)",
    },
    paddingInline: "1.25rem",
    fontSize: "15px",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    outline: "none",
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  menuBtn: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    color: color.foreground,
    display: {
      default: "inline-flex",
      "@media (min-width: 768px)": "none",
    },
  },
  sheet: {
    width: "100%",
    maxWidth: {
      default: "none",
      "@media (min-width: 640px)": "28rem",
    },
    gap: 0,
    borderWidth: 0,
    backgroundColor: color.paper,
    padding: 0,
    color: color.foreground,
    borderLeftWidth: {
      default: 0,
      "@media (min-width: 640px)": 1,
    },
    borderLeftStyle: "solid",
    borderLeftColor: {
      default: "transparent",
      "@media (min-width: 640px)": color.border,
    },
  },
  menuHeadRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "1rem",
  },
  close: {
    borderRadius: radius.xl,
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
});

export function LandingHeader({
  startHref = "/sign-up",
  accountHref = "/sign-in",
  accountLabel,
}: {
  startHref?: string;
  accountHref?: string;
  accountLabel?: string;
}) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const onHome = pathname === "/";
  const resolvedAccountLabel =
    accountHref === "/sign-in"
      ? dict.common.signIn
      : accountHref === "/onboarding"
        ? dict.landing.continue
        : accountHref === "/dashboard"
          ? dict.landing.dashboard
          : (accountLabel ?? dict.common.signIn);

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
      label: dict.landing.how,
      hint: dict.landing.howHint,
    },
    {
      href: onHome ? "#sample" : "/#sample",
      index: "02",
      label: dict.landing.sample,
      hint: dict.landing.sampleHint,
    },
    {
      href: startHref,
      index: "03",
      label: dict.landing.upload,
      hint: startHref === "/sign-up" ? dict.landing.uploadHint : dict.landing.workspaceHint,
    },
  ];

  return (
    <header {...sx("landing-enter", styles.header)}>
      <div {...stylex.props(styles.bar)}>
        <BrandMark xstyle={styles.shrink} />
        <nav {...stylex.props(styles.nav)} aria-label={dict.landing.primaryNav}>
          {links.map((link) =>
            link.href.startsWith("#") ? (
              <a key={link.href} href={link.href} {...stylex.props(styles.navLink)}>
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                {...stylex.props(styles.navLink)}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div {...stylex.props(styles.actions)}>
          <LandingTourButton />
          <LanguageSwitcher />
          <ThemeToggle className={stylex.props(styles.theme).className} />
          <Link
            href={accountHref}
            prefetch={true}
            data-tour="landing-account"
            {...stylex.props(styles.account)}
          >
            {resolvedAccountLabel}
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                xstyle={styles.menuBtn}
                aria-label={dict.common.openMenu}
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              overlayClassName="landing-menu-overlay"
              className="landing-menu"
              xstyle={styles.sheet}
            >
              <SheetHeader className="landing-menu-head">
                <div {...stylex.props(styles.menuHeadRow)}>
                  <div>
                    <p className="landing-menu-kicker">jobfitAI</p>
                    <SheetTitle className="landing-menu-title">{dict.landing.menuTitle}</SheetTitle>
                    <SheetDescription xstyle={styles.srOnly}>
                      {dict.landing.menuDescription}
                    </SheetDescription>
                  </div>
                  <SheetClose asChild>
                    <Button
                      variant="outline"
                      size="icon-lg"
                      className="landing-menu-close"
                      xstyle={styles.close}
                      aria-label={dict.common.closeMenu}
                    >
                      <X />
                    </Button>
                  </SheetClose>
                </div>
              </SheetHeader>
              <nav className="landing-menu-nav" aria-label={dict.landing.mobileNav}>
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
                  {resolvedAccountLabel}
                </Link>
                {accountHref === "/sign-in" ? (
                  <p className="landing-menu-note">
                    {dict.landing.noAccount}{" "}
                    <Link
                      href="/sign-up"
                      prefetch={true}
                      onClick={closeMenu}
                    >
                      {dict.landing.createOne}
                    </Link>
                  </p>
                ) : (
                  <p className="landing-menu-note">
                    {dict.landing.workspaceNote}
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
