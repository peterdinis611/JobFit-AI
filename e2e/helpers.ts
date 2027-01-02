import type { Page } from "@playwright/test";

export async function closeTour(page: Page) {
  const tour = page.getByRole("dialog");
  await tour.waitFor({ state: "visible", timeout: 4_000 }).catch(() => undefined);
  if (await tour.isVisible()) {
    await tour.getByRole("button", { name: /Close|Zavrieť|Zavřít/i }).click();
    await tour.waitFor({ state: "hidden" }).catch(() => undefined);
  }
}

export async function setLocaleCookie(page: Page, locale: "en" | "sk" | "cs") {
  const baseURL = process.env.TEST_BASE_URL ?? "http://localhost:3000";
  await page.context().addCookies([
    {
      name: "jobfit.locale",
      value: locale,
      url: baseURL,
    },
  ]);
}
