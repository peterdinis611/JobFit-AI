"use client";

import Link from "next/link";
import { Search } from "@/components/icons";
import { useI18n } from "@/lib/i18n/provider";

const popularRoles = ["Frontend", "Product", "Data"];

export function LandingSearch({ startHref }: { startHref: string }) {
  const { dict } = useI18n();
  return (
    <>
      <div className="landing-search landing-enter landing-enter-4" data-tour="landing-search">
        <Link href={startHref} prefetch={true} className="landing-search-field">
          <span>{dict.landing.resumeField}</span>
          <small>{dict.landing.resumeFieldHint}</small>
        </Link>
        <Link href={startHref} prefetch={true} className="landing-search-field">
          <span>{dict.landing.openingField}</span>
          <small>{dict.landing.openingFieldHint}</small>
        </Link>
        <Link
          href={startHref}
          prefetch={true}
          className="landing-search-submit"
          aria-label={dict.landing.analyze}
        >
          <Search aria-hidden="true" />
        </Link>
      </div>

      <p className="landing-popular landing-enter landing-enter-5">
        <strong>{dict.landing.popular}</strong>
        {popularRoles.map((role) => (
          <Link key={role} href={startHref} prefetch={true}>
            {role}
          </Link>
        ))}
      </p>
    </>
  );
}
