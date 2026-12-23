import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeSonner } from "@/components/theme/theme-sonner";
import { getSiteUrl, siteDescription, siteName } from "@/lib/site";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "jobfitAI — check if your resume fits the job",
    template: "%s · jobfitAI",
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "jobfitAI",
    "resume match",
    "job opening",
    "CV fit",
    "resume analysis",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName,
    title: "jobfitAI — check if your resume fits the job",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "jobfitAI — check if your resume fits the job",
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased">
        <ThemeProvider>
          <AppProviders>
            <div className="studio-grain" aria-hidden />
            {children}
            <ThemeSonner />
          </AppProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
