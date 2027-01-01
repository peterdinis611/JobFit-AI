import * as stylex from "@stylexjs/stylex";

export const color = stylex.defineVars({
  navy: "var(--navy)",
  navy2: "var(--navy-2)",
  pink: "var(--pink)",
  paper: "var(--paper)",
  paperInk: "var(--paper-ink)",
  paper2: "var(--paper-2)",
  rule: "var(--rule)",
  background: "var(--background)",
  foreground: "var(--foreground)",
  card: "var(--card)",
  cardForeground: "var(--card-foreground)",
  popover: "var(--popover)",
  popoverForeground: "var(--popover-foreground)",
  primary: "var(--primary)",
  primaryDeep: "var(--primary-deep)",
  primaryForeground: "var(--primary-foreground)",
  secondary: "var(--secondary)",
  secondaryForeground: "var(--secondary-foreground)",
  muted: "var(--muted)",
  mutedForeground: "var(--muted-foreground)",
  accent: "var(--accent)",
  accentForeground: "var(--accent-foreground)",
  destructive: "var(--destructive)",
  border: "var(--border)",
  input: "var(--input)",
  ring: "var(--ring)",
  fit: "var(--fit)",
  partial: "var(--partial)",
  highlight: "var(--highlight)",
  sidebar: "var(--sidebar)",
  sidebarForeground: "var(--sidebar-foreground)",
  sidebarPrimary: "var(--sidebar-primary)",
  sidebarPrimaryForeground: "var(--sidebar-primary-foreground)",
  sidebarAccent: "var(--sidebar-accent)",
  sidebarAccentForeground: "var(--sidebar-accent-foreground)",
  sidebarBorder: "var(--sidebar-border)",
  sidebarRing: "var(--sidebar-ring)",
});

export const font = stylex.defineVars({
  sans: 'var(--font-hanken), "Hanken Grotesk", sans-serif',
  heading: 'var(--font-hanken), "Hanken Grotesk", sans-serif',
});

export const radius = stylex.defineVars({
  sm: "calc(var(--radius) * 0.6)",
  md: "calc(var(--radius) * 0.8)",
  lg: "var(--radius)",
  xl: "calc(var(--radius) * 1.4)",
  xxl: "calc(var(--radius) * 1.8)",
});
