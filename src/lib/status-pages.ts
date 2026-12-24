export type StatusPageCopy = {
  code: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  retry?: boolean;
};

export const statusPages = {
  "401": {
    code: "401",
    title: "Sign in to continue",
    description:
      "This page needs a signed-in workspace. Open sign in, then return to the page you wanted.",
    primaryHref: "/sign-in",
    primaryLabel: "Open sign in",
  },
  "404": {
    code: "404",
    title: "This page is not here",
    description:
      "The link may be old, or the opening was removed. Go back to the dashboard or start from the home page.",
    primaryHref: "/dashboard",
    primaryLabel: "Open dashboard",
  },
  "429": {
    code: "429",
    title: "Too many requests",
    description:
      "The workspace asked you to slow down. Wait a moment, then retry the request.",
    primaryHref: "/",
    primaryLabel: "Back to home",
    retry: true,
  },
  "500": {
    code: "500",
    title: "Something went wrong",
    description:
      "The page could not load. Retry the request. If it keeps failing, wait a moment and try again.",
    primaryHref: "/",
    primaryLabel: "Back to home",
    retry: true,
  },
  "502": {
    code: "502",
    title: "The workspace did not get a response",
    description:
      "An upstream service failed to answer. Retry the request in a moment.",
    primaryHref: "/",
    primaryLabel: "Back to home",
    retry: true,
  },
  "503": {
    code: "503",
    title: "The workspace is temporarily unavailable",
    description:
      "jobfitAI could not reach a required service. Retry the request shortly.",
    primaryHref: "/",
    primaryLabel: "Back to home",
    retry: true,
  },
} as const satisfies Record<string, StatusPageCopy>;

export type StatusPageCode = keyof typeof statusPages;
