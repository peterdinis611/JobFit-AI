import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "";
const password = process.env.E2E_PASSWORD ?? "";
const hasAccount = Boolean(email && password);

const workspacePaths = [
  "/dashboard",
  "/pipeline",
  "/resume",
  "/analyses",
  "/settings",
  "/onboarding",
] as const;

test.describe("jobfitAI browser smoke", () => {
  test("landing page loads the public offer", async ({ page }) => {
    await page.goto("/");
    const tour = page.getByRole("dialog");
    await tour.waitFor({ state: "visible", timeout: 8_000 }).catch(() => undefined);
    if (await tour.isVisible()) {
      await tour.getByRole("button", { name: "Close" }).click();
    }
    await expect(page.getByRole("heading", { level: 1 })).toContainText("jobfitAI");
    await expect(page.getByText("Import a job link or paste an opening")).toBeVisible();
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Describe jobfitAI" })).toBeVisible();
  });

  test("landing tour describes the product", async ({ page }) => {
    await page.goto("/");
    const tour = page.getByRole("dialog", { name: "jobfitAI checks a resume against one opening" });
    await expect(tour).toBeVisible();
    await tour.getByRole("button", { name: "Close" }).click();
    await expect(tour).toHaveCount(0);

    await page.getByRole("button", { name: "Describe jobfitAI" }).click();
    await expect(page.getByRole("dialog", { name: "jobfitAI checks a resume against one opening" })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("dialog", { name: "Start from the resume and the opening" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("auth pages render usable forms", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();

    await page.goto("/sign-up");
    await expect(page.getByRole("heading", { name: "New account" })).toBeVisible();
    await expect(page.getByLabel("Name")).toBeVisible();

    await page.goto("/forgot-password");
    await expect(page.getByRole("heading", { name: "Forgot password" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
  });

  test("status pages keep their catalog copy", async ({ page }) => {
    await page.goto("/401");
    await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();

    await page.goto("/404");
    await expect(page.getByRole("heading", { name: "This page is not here" })).toBeVisible();

    await page.goto("/429");
    await expect(page.getByRole("heading", { name: "Too many requests" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry request" })).toBeVisible();
  });

  test("unsigned visitors cannot open the workspace", async ({ page }) => {
    for (const path of workspacePaths) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`/sign-in\\?next=${encodeURIComponent(path)}`));
      await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    }

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/401\?next=%2Fadmin/);
    await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open sign in" })).toBeVisible();
  });

  test("unknown pages show the 404 screen", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page is not here" })).toBeVisible();
  });

  test("signed-in workspace opens dashboard, resume, and settings", async ({ page }) => {
    test.skip(!hasAccount, "Set E2E_EMAIL and E2E_PASSWORD to run the signed-in smoke.");

    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("textbox", { name: "Password" }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Check an opening" })).toBeVisible();
    await expect(page.getByLabel("Job opening")).toBeVisible();

    await page.goto("/resume");
    await expect(page.getByRole("heading", { name: "Resume" })).toBeVisible();

    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  });
});
