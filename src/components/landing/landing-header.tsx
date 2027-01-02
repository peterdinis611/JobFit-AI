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
import { styles } from "@/styles/components/landing/landing-header.stylex";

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
