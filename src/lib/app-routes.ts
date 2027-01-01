export const appNavRoutes = [
  {
    href: "/dashboard",
    nav: "Dashboard",
    title: "Check an opening",
    description: "Import a job opening or paste the job text, then read the fit.",
    crumbs: [{ label: "Dashboard" }],
  },
  {
    href: "/pipeline",
    nav: "Pipeline",
    title: "This week's applications",
    description: "See what to send, follow up, or attend, then move each opening across the board.",
    crumbs: [
      { href: "/dashboard", label: "Dashboard" },
      { label: "Pipeline" },
    ],
  },
  {
    href: "/resume",
    nav: "Resume",
    title: "Resume",
    description: "Upload a PDF or paste the resume text, keep more than one version, and restore an earlier save.",
    crumbs: [
      { href: "/dashboard", label: "Dashboard" },
      { label: "Resume" },
    ],
  },
  {
    href: "/analyses",
    nav: "Analyses",
    title: "Analyses",
    description: "Search, sort, and page through every saved opening. Press ? for shortcuts.",
    crumbs: [
      { href: "/dashboard", label: "Dashboard" },
      { label: "Analyses" },
    ],
  },
  {
    href: "/settings",
    nav: "Settings",
    title: "Settings",
    description: "Update the name on this workspace, the login email, or the password.",
    crumbs: [
      { href: "/dashboard", label: "Dashboard" },
      { label: "Settings" },
    ],
  },
] as const;

export type AppNavHref = (typeof appNavRoutes)[number]["href"];

export function isAppNavHref(href: string): href is AppNavHref {
  return appNavRoutes.some((route) => route.href === href);
}

export function isWorkspacePendingHref(href: string) {
  if (isAppNavHref(href)) return true;
  return href === "/analyses/compare" || href.startsWith("/analyses/");
}

export function appRouteFor(href: string) {
  return appNavRoutes.find((route) => route.href === href) ?? null;
}

export function appNavTitle(pathname: string) {
  if (pathname.startsWith("/pipeline")) return "Pipeline";
  if (pathname.startsWith("/resume")) return "Resume";
  if (pathname.startsWith("/analyses")) return "Analyses";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}
