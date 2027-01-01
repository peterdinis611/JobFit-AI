import Link from "next/link";
import { siteYear } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="landing-footer landing-enter landing-enter-6">
      <p>jobfitAI · {siteYear}</p>
      <nav aria-label="Legal">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </footer>
  );
}
