import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/landing/legal-page";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Contact",
  description: "How to reach the jobfitAI workspace about an account, a resume, or saved analyses.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPage kicker="Contact" title="Account and workspace requests">
      <p>
        Sign in to manage the name, email, password, resume, and analyses for this account. Privacy
        requests for a workspace are handled there.
      </p>
      <p>
        Delete the workspace from{" "}
        <Link href="/settings">Settings</Link> when you want the saved resume and analyses removed.
        Unsigned visitors can create an account from <Link href="/sign-up">Sign up</Link>.
      </p>
      <p>
        Read <Link href="/privacy">Privacy</Link> for what the workspace stores, and{" "}
        <Link href="/terms">Terms</Link> for how the comparison may be used.
      </p>
    </LegalPage>
  );
}
