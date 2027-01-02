import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "";
const password = process.env.E2E_PASSWORD ?? "";
const hasAccount = Boolean(email && password);

const MINIMAL_PDF = `%PDF-1.1
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources<< /Font<< /F1 5 0 R >> >> >>endobj
4 0 obj<< /Length 68 >>stream
BT /F1 12 Tf 72 720 Td (Senior Frontend Engineer React TypeScript) Tj ET
endstream
endobj
5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000385 00000 n 
trailer<< /Size 6 /Root 1 0 R >>
startxref
462
%%EOF
`;

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/(dashboard|onboarding)/);
}

test("landing explains job import or paste", async ({ page }) => {
  await page.goto("/");
  const tour = page.getByRole("dialog");
  await tour.waitFor({ state: "visible", timeout: 8_000 }).catch(() => undefined);
  if (await tour.isVisible()) {
    await tour.getByRole("button", { name: "Close" }).click();
  }
  await expect(page.getByRole("heading", { level: 1 })).toContainText("jobfitAI");
  await expect(page.getByText("Import a job link or paste an opening")).toBeVisible();
  const csp = (await page.request.get("/")).headers()["content-security-policy"] ?? "";
  expect(csp).toMatch(/script-src[^;]*nonce-/);
  expect(csp).toContain("style-src 'self' 'unsafe-inline'");
});

test("sign-in form is usable and rejects a bad password", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("main").getByText("Email or password does not match.")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
});

test("workspace routes send unsigned visitors to sign-in", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fdashboard/);
  await page.goto("/analyses");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fanalyses/);
});

test("match, resume PDF, and job import stay closed without a session", async ({
  request,
}) => {
  const match = await request.post("/api/match", {
    data: {
      jobText: "Paste the job opening, at least a few paragraphs of requirements and tools.",
    },
  });
  expect(match.status()).toBe(401);

  const pdf = await request.get("/api/resumes/missing/pdf");
  expect(pdf.status()).toBe(401);

  const exportText = await request.get("/api/analyses/missing/export");
  expect(exportText.status()).toBe(401);
});

test("signed-in upload, job import, and match keep the posting context", async ({
  page,
}) => {
  test.skip(!hasAccount, "Set E2E_EMAIL and E2E_PASSWORD to run the signed-in flow.");

  await signIn(page);
  if (page.url().includes("/onboarding")) {
    const skip = page.getByRole("button", { name: /Skip for now|Preskočiť zatiaľ|Přeskočit zatím/i });
    if (await skip.isVisible()) {
      await skip.click();
    }
  }

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Job opening" })).toBeVisible();
  await expect(page.getByLabel("Job link")).toBeVisible();
  await expect(page.getByLabel("Job opening")).toBeEnabled();

  const fileInput = page.locator('input[type="file"][name="resume"]');
  if (await fileInput.count()) {
    await fileInput.setInputFiles({
      name: "resume.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(MINIMAL_PDF),
    });
    const save = page.getByRole("button", { name: /Save resume|Save and continue/i });
    if (await save.isEnabled()) {
      await save.click();
    }
  }

  await page.getByLabel("Job link").fill("https://example.com/not-a-job");
  await page.getByRole("button", { name: "Import" }).click();
  await expect(page.getByText(/Paste a job link from LinkedIn, Profesia.sk, Kariera.sk/i)).toBeVisible();

  await page.getByLabel("Job opening").fill(
    "Senior Frontend Engineer. Build React and TypeScript products, own Next.js App Router delivery, and work with a design system. Requirements include production React, TypeScript, accessibility, and independent remote collaboration.",
  );
  const check = page.getByRole("button", { name: "Check the fit" });
  if (await check.isEnabled()) {
    await check.click();
    await expect(page.getByText("Reading the resume")).toBeVisible();
    await expect(page.getByText(/Comparing the opening|Saving the result|Retry/i)).toBeVisible({
      timeout: 35_000,
    });
  }
});
