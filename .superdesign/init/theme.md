# Theme tokens

## Compact summary

- Fonts: Hanken Grotesk 400/500 via `--font-hanken`
- Light: navy `#1a2039`, pink `#f9a3c0`, paper `#f4efe8`, card `#fbf7f1`, muted `#5d5664`
- Dark: background `#14182b`, card `#1c2238`, foreground `#f4efe8`, primary pink `#f9a3c0`
- Radius: `0.5rem`
- Sidebar light: navy background, pink accent
- Landing CSS still uses hardcoded navy/pink/paper and oversized editorial bands

## Raw `src/app/globals.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

:root {
  --navy: #1a2039;
  --navy-2: #212846;
  --pink: #f9a3c0;
  --pink-muted: #b9879c;
  --paper: #f4efe8;
  --paper-ink: #1a2039;
  --paper-2: #fbf7f1;
  --rule: #e4d9cb;

  --background: #f4efe8;
  --foreground: #1a2039;
  --card: #fbf7f1;
  --card-foreground: #1a2039;
  --popover: #fbf7f1;
  --popover-foreground: #1a2039;
  --primary: #1a2039;
  --primary-foreground: #f9a3c0;
  --secondary: #ebe3d6;
  --secondary-foreground: #1a2039;
  --muted: #ebe3d6;
  --muted-foreground: #5d5664;
  --accent: #f9a3c0;
  --accent-foreground: #1a2039;
  --destructive: #c4242a;
  --border: #e0d4c4;
  --input: #d7cbbd;
  --ring: #f9a3c0;
  --chart-1: #1a2039;
  --chart-2: #f9a3c0;
  --chart-3: #b9879c;
  --chart-4: #5d5664;
  --chart-5: #2a3358;
  --radius: 0.5rem;
  --sidebar: #1a2039;
  --sidebar-foreground: #f4efe8;
  --sidebar-primary: #f9a3c0;
  --sidebar-primary-foreground: #1a2039;
  --sidebar-accent: #212846;
  --sidebar-accent-foreground: #f9a3c0;
  --sidebar-border: #2a3358;
  --sidebar-ring: #f9a3c0;

  --font: var(--font-hanken), "Hanken Grotesk", sans-serif;
}

.dark {
  --navy: #12162a;
  --navy-2: #1a2039;
  --pink: #f9a3c0;
  --pink-muted: #c9a0b0;
  --paper: #1c2238;
  --paper-ink: #f4efe8;
  --paper-2: #222a46;
  --rule: #3a4464;

  --background: #14182b;
  --foreground: #f4efe8;
  --card: #1c2238;
  --card-foreground: #f4efe8;
  --popover: #1c2238;
  --popover-foreground: #f4efe8;
  --primary: #f9a3c0;
  --primary-foreground: #1a2039;
  --secondary: #2a3358;
  --secondary-foreground: #f4efe8;
  --muted: #2a3358;
  --muted-foreground: #c9bfd0;
  --accent: #f9a3c0;
  --accent-foreground: #1a2039;
  --destructive: #ff6b70;
  --border: #343c5c;
  --input: #3a4464;
  --ring: #f9a3c0;
  --chart-1: #f9a3c0;
  --chart-2: #f4efe8;
  --chart-3: #b9879c;
  --chart-4: #c9bfd0;
  --chart-5: #2a3358;
  --sidebar: #101427;
  --sidebar-foreground: #f4efe8;
  --sidebar-primary: #f9a3c0;
  --sidebar-primary-foreground: #1a2039;
  --sidebar-accent: #1a2039;
  --sidebar-accent-foreground: #f9a3c0;
  --sidebar-border: #2a3358;
  --sidebar-ring: #f9a3c0;
}

html {
  color-scheme: light;
}

html.dark {
  color-scheme: dark;
}

:root {
  --step-small: clamp(0.8125rem, 0.79rem + 0.1vw, 0.875rem);
  --step-body: clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem);
  --step-lead: clamp(1.25rem, 1.1rem + 0.7vw, 1.625rem);
  --step-head: clamp(2rem, 1.3rem + 3.2vw, 4rem);
}

* { box-sizing: border-box; }

html, body {
  min-height: 100%;
  margin: 0;
  letter-spacing: -0.005em;
}

.num { font-variant-numeric: tabular-nums; }

/* ---------- landing: the timesheet is the object ---------- */

.landing {
  background: #1a2039;
  color: #f9a3c0;
  min-height: 100svh;
}

.mark {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
  letter-spacing: -0.04em;
  text-decoration: none;
}

.mark-glyph {
  width: 28px;
  height: 28px;
  background: #f9a3c0;
  color: #1a2039;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 500;
}

.hero {
  min-height: 100svh;
  display: grid;
  place-items: start center;
  padding: 40px 28px 0;
}

.sheet {
  width: min(520px, 100%);
  aspect-ratio: 5 / 7;
  background: #f4efe8;
  color: #1a2039;
  padding: 56px 40px 40px;
  margin-top: 48px;
  clip-path: polygon(
    18px 0, calc(100% - 18px) 0, 100% 18px, 100% calc(100% - 18px),
    calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px), 0 18px
  );
  overflow: hidden;
}

.sheet h1 {
  margin: 0;
  font-size: clamp(48px, 6vw, 84px);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.9;
  text-align: center;
}

.sheet h1 span { display: block; }
.sheet h1 span:first-child { transform: translateX(-8%); }
.sheet h1 span:last-child { transform: translateX(8%); }

.diamond {
  width: 10px;
  height: 10px;
  margin: 22px auto;
  background: #1a2039;
  transform: rotate(45deg);
  animation: pulse-diamond 2.4s ease-in-out infinite;
}

.sheet-kicker {
  margin: 0 0 18px;
  text-align: center;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sheet-total {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid #e4d9cb;
}

.match-steps {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 12px;
  font-size: 15px;
  line-height: 1.4;
}

.match-stamp {
  min-width: 140px;
  background: #1a2039;
  color: #f9a3c0;
  padding: 18px 16px;
  display: grid;
  gap: 8px;
  justify-items: start;
}

.dark .match-stamp {
  background: #f9a3c0;
  color: #1a2039;
}

.match-stamp .num {
  font-size: 48px;
  line-height: 0.9;
  letter-spacing: -0.05em;
}

.sheet-lead {
  margin: 0 auto;
  max-width: 28ch;
  text-align: center;
  font-size: 15px;
  line-height: 1.45;
}

.sheet-rows {
  margin-top: 28px;
  display: grid;
  gap: 10px;
}

.sheet-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  font-size: 15px;
}

.band {
  padding: 96px 28px;
}

.band h2 {
  margin: 0 0 18px;
  font-size: var(--step-head);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.95;
  max-width: 16ch;
}

.band p {
  margin: 0;
  max-width: 42ch;
  font-size: var(--step-body);
  line-height: 1.45;
  color: #f9a3c0;
}

.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
  margin-top: 48px;
}

.facts strong {
  display: block;
  font-size: 26px;
  font-weight: 500;
  letter-spacing: -0.04em;
}

.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 88svh;
}

.split-visual {
  display: grid;
  place-items: center;
  padding: 40px;
  background: #212846;
}

.split-copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px 0 0;
  flex: 1;
}

.split > div:last-child {
  display: flex;
  flex-direction: column;
  padding: 48px 40px;
}

.split-title {
  margin: 0 0 28px;
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
}

.split-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.split-actions a {
  min-height: 72px;
  display: grid;
  place-items: center;
  text-decoration: none;
  background: #f9a3c0;
  color: #1a2039;
}

.split-actions a + a {
  background: #212846;
  color: #f9a3c0;
}

.slip-wrap {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: start;
}

.slip {
  width: min(460px, 100%);
  background: #f4efe8;
  color: #1a2039;
  padding: 28px 24px 48px;
  clip-path: polygon(
    0 0, 100% 0, 100% calc(100% - 14px),
    96% 100%, 92% calc(100% - 14px), 88% 100%, 84% calc(100% - 14px),
    80% 100%, 76% calc(100% - 14px), 72% 100%, 68% calc(100% - 14px),
    64% 100%, 60% calc(100% - 14px), 56% 100%, 52% calc(100% - 14px),
    48% 100%, 44% calc(100% - 14px), 40% 100%, 36% calc(100% - 14px),
    32% 100%, 28% calc(100% - 14px), 24% 100%, 20% calc(100% - 14px),
    16% 100%, 12% calc(100% - 14px), 8% 100%, 4% calc(100% - 14px), 0 100%
  );
}

.slip h3 {
  margin: 28px 0 10px;
  font-size: 16px;
  font-weight: 500;
}

.slip-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 8px;
  align-items: baseline;
  font-size: 16px;
  margin: 8px 0;
}

.slip-row i {
  border-bottom: 4px dotted #1a2039;
  height: 0.7em;
}

.slip-total {
  margin-top: 18px;
  background: #1a2039;
  color: #f4efe8;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
}

.cta-band {
  background: #f9a3c0;
  color: #1a2039;
  min-height: 90svh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 40px;
  gap: 32px;
}

.cta-band h2 {
  align-self: end;
  margin: 0;
  font-size: clamp(48px, 7vw, 96px);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.92;
}

.site-footer {
  min-height: 90svh;
  padding: 40px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #1a2039;
}

.footer-mail {
  font-size: clamp(36px, 8vw, 92px);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.95;
  text-decoration: none;
}

.reveal {
  animation: rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.sheet-row {
  animation: rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.sheet-row:nth-child(1) { animation-delay: 80ms; }
.sheet-row:nth-child(2) { animation-delay: 140ms; }
.sheet-row:nth-child(3) { animation-delay: 200ms; }
.sheet-row:nth-child(4) { animation-delay: 260ms; }
.sheet-row:nth-child(5) { animation-delay: 320ms; }
.sheet-row:nth-child(6) { animation-delay: 380ms; }

.facts > div {
  animation: rise 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.facts > div:nth-child(2) { animation-delay: 90ms; }
.facts > div:nth-child(3) { animation-delay: 180ms; }

.bars span {
  transform-origin: bottom center;
  animation: grow 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.slip-row {
  animation: rise 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.landing-dialog {
  animation: rise 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
}

@keyframes grow {
  from { transform: scaleY(0.15); opacity: 0.35; }
  to { transform: none; opacity: 1; }
}

@keyframes pulse-diamond {
  0%, 100% { transform: rotate(45deg) scale(1); opacity: 1; }
  50% { transform: rotate(45deg) scale(1.18); opacity: 0.7; }
}

.foot-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px 24px;
  font-size: 15px;
}

@media (prefers-reduced-motion: reduce) {
  .reveal,
  .sheet-row,
  .facts > div,
  .bars span,
  .slip-row,
  .landing-dialog,
  .diamond {
    animation: none;
  }
}

/* ---------- product fragments ---------- */

.week-card {
  width: min(420px, 100%);
  background: #fbf7f1;
  color: #1a2039;
  padding: 20px;
}

.week-card header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 14px;
}

.bars {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  align-items: end;
  height: 140px;
}

.bars span {
  display: block;
  background: #1a2039;
  min-height: 2px;
}

.bars small {
  display: block;
  margin-top: 8px;
  text-align: center;
  color: #5d5664;
  font-size: 12px;
}

.facts .week-card {
  width: 100%;
}

@media (max-width: 900px) {
  .facts, .split, .slip-wrap, .cta-band {
    grid-template-columns: 1fr;
  }
  .hero { padding-left: 16px; padding-right: 16px; }
  .sheet { aspect-ratio: auto; min-height: 78svh; margin-top: 24px; padding: 36px 22px; }
  .split > div:last-child { padding: 32px 22px; }
  .sheet h1 span { transform: none; }
  .cta-band { padding: 28px 20px 40px; min-height: auto; }
  .cta-band h2 { align-self: start; }
}

@theme inline {
  --font-heading: var(--font-hanken), "Hanken Grotesk", sans-serif;
  --font-sans: var(--font-hanken), "Hanken Grotesk", sans-serif;
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-foreground: var(--foreground);
  --color-background: var(--background);
  --color-navy: var(--navy);
  --color-navy-2: var(--navy-2);
  --color-pink: var(--pink);
  --color-pink-muted: var(--pink-muted);
  --color-paper: var(--paper);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  html {
    @apply font-sans;
  }
  body {
    @apply bg-background text-foreground;
  }
  a {
    color: inherit;
  }
  button, input, select, textarea {
    font: inherit;
  }
  button:not(:disabled), [role="button"]:not(:disabled) {
    cursor: pointer;
  }
}

```

## Root layout fonts

```tsx
import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSonner } from "@/components/theme-sonner";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: "Fits — resume and job opening",
  description:
    "Fits compares your resume with a job opening and tells you whether they match.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased">
        <ThemeProvider>
          {children}
          <ThemeSonner />
        </ThemeProvider>
      </body>
    </html>
  );
}

```
