import { readFile } from "node:fs/promises";
import path from "node:path";

const SAMPLE = {
  Email: "alex@example.com",
  Token: "482193",
  TokenHash: "preview-token-hash",
  SiteURL: "http://localhost:3000",
};

export async function renderEmailPreview(
  fileName: "confirm-signup.html" | "forgot-password.html" | "reset-password.html",
) {
  const raw = await readFile(path.join(process.cwd(), "emails", fileName), "utf8");
  return raw
    .replaceAll("{{ .Email }}", SAMPLE.Email)
    .replaceAll("{{ .Token }}", SAMPLE.Token)
    .replaceAll("{{ .TokenHash }}", SAMPLE.TokenHash)
    .replaceAll("{{ .SiteURL }}", SAMPLE.SiteURL);
}
