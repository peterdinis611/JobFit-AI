import { expect, test } from "@playwright/test";
import { closeTour, setLocaleCookie } from "./helpers";

test.describe("jobfitAI public flows", () => {
  test.beforeEach(async ({ page }) => {
    await setLocaleCookie(page, "en");
  });

  test("legal pages and contact stay readable", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { level: 1, name: "What this workspace keeps" })).toBeVisible();

    await page.goto("/terms");
    await expect(page.getByRole("heading", { level: 1, name: "Using jobfitAI" })).toBeVisible();

    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1, name: "Account and workspace requests" })).toBeVisible();
  });

  test("language switcher changes the landing copy", async ({ page }) => {
    await page.goto("/");
    await closeTour(page);

    await page.getByRole("combobox", { name: "Language" }).click();
    await page.getByRole("option", { name: "Slovenčina" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("jobfitAI");
    await expect(page.getByRole("link", { name: "Preskočiť na obsah" })).toBeVisible();

    await page.getByRole("combobox", { name: "Jazyk" }).click();
    await page.getByRole("option", { name: "Čeština" }).click();
    await expect(page.getByRole("link", { name: "Přeskočit na obsah" })).toBeVisible();

    await page.getByRole("combobox", { name: "Jazyk" }).click();
    await page.getByRole("option", { name: "English" }).click();
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeVisible();
  });

  test("theme control switches the document theme", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/sign-in");
    const html = page.locator("html");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    const darkToggle = page.getByRole("button", { name: "Switch to dark mode" });
    if (await darkToggle.isVisible()) {
      await darkToggle.click();
    }
    await expect(html).toHaveClass(/dark/);
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(html).toHaveClass(/light/);
  });

  test("unsigned compare and analysis pages ask for sign-in", async ({ page }) => {
    await page.goto("/analyses/compare");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fanalyses%2Fcompare/);

    await page.goto("/analyses/missing-analysis");
    await expect(page).toHaveURL(/\/sign-in\?next=/);
  });

  test("expired reset links show the 15-minute notice", async ({ page }) => {
    await page.goto("/forgot-password?expired=1");
    await expect(page.getByRole("heading", { name: "Reset link expired" })).toBeVisible();
    await expect(
      page.getByRole("alert").filter({ hasText: "This reset link is no longer valid" }),
    ).toContainText("within 15 minutes");
  });

  test("remaining status pages keep their catalog copy", async ({ page }) => {
    await page.goto("/500");
    await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();

    await page.goto("/502");
    await expect(page.getByRole("heading", { name: "The workspace did not get a response" })).toBeVisible();

    await page.goto("/503");
    await expect(page.getByRole("heading", { name: "The workspace is temporarily unavailable" })).toBeVisible();
  });

  test("email preview shows the sample auth messages", async ({ page }) => {
    await page.goto("/email-preview");
    await expect(page.getByRole("heading", { name: "Auth email templates" })).toBeVisible();
    await expect(page.getByTitle("Confirm signup email")).toBeVisible();
    await expect(page.getByTitle("Forgot password email")).toBeVisible();
  });

  test("phone landing opens the menu with sign in", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await closeTour(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("heading", { name: "Menu" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });
});
