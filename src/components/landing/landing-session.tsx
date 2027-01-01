import Link from "next/link";
import { Search } from "@/components/icons";
import { LandingHeader } from "@/components/landing/landing-header";
import { landingCtas } from "@/lib/post-auth";

const popularRoles = ["Frontend", "Product", "Data"];

export function LandingHeaderFallback() {
  return <LandingHeader />;
}

export async function LandingSessionHeader() {
  const ctas = await landingCtas();
  return <LandingHeader {...ctas} />;
}

export function LandingSearchFallback() {
  return <LandingSearch startHref="/sign-up" />;
}

export async function LandingSessionSearch() {
  const { startHref } = await landingCtas();
  return <LandingSearch startHref={startHref} />;
}

function LandingSearch({ startHref }: { startHref: string }) {
  return (
    <>
      <div className="landing-search landing-enter landing-enter-4" data-tour="landing-search">
        <Link href={startHref} prefetch={true} className="landing-search-field">
          <span>Resume</span>
          <small>Upload a PDF or paste the text</small>
        </Link>
        <Link href={startHref} prefetch={true} className="landing-search-field">
          <span>Opening</span>
          <small>Import a job link or paste the text</small>
        </Link>
        <Link
          href={startHref}
          prefetch={true}
          className="landing-search-submit"
          aria-label="Analyze fit"
        >
          <Search aria-hidden="true" />
        </Link>
      </div>

      <p className="landing-popular landing-enter landing-enter-5">
        <strong>Popular roles:</strong>
        {popularRoles.map((role) => (
          <Link key={role} href={startHref} prefetch={true}>
            {role}
          </Link>
        ))}
      </p>
    </>
  );
}
