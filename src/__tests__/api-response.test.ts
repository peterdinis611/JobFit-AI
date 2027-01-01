import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RateLimitError } from "@/lib/rate-limit";
import {
  rateLimitedApiResponse,
  unauthorizedApiResponse,
  wantsHtml,
  withApiErrors,
} from "@/lib/api-response";

describe("api responses", () => {
  it("treats browser visits as HTML", () => {
    const html = new Request("http://localhost:3000/api/resumes/1/pdf", {
      headers: { accept: "text/html,application/xhtml+xml" },
    });
    const plain = new Request("http://localhost:3000/api/resumes/1/pdf", {
      headers: { accept: "*/*" },
    });
    assert.equal(wantsHtml(html), true);
    assert.equal(wantsHtml(plain), false);
  });

  it("sends browser 401 visits to the 401 page", async () => {
    const request = new Request("http://localhost:3000/api/resumes/missing/pdf", {
      headers: { accept: "text/html" },
    });
    const response = unauthorizedApiResponse(request);
    assert.equal(response.status, 307);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:3000/401?next=%2Fapi%2Fresumes%2Fmissing%2Fpdf",
    );
  });

  it("keeps API 401 as text for non-HTML clients", async () => {
    const request = new Request("http://localhost:3000/api/resumes/missing/pdf");
    const response = unauthorizedApiResponse(request);
    assert.equal(response.status, 401);
    assert.equal(await response.text(), "Sign in to continue.");
  });

  it("maps statement timeout to 503", async () => {
    const response = await withApiErrors("test", async () => {
      throw Object.assign(new Error("canceling statement due to statement timeout"), {
        code: "57014",
      });
    });
    assert.equal(response.status, 503);
  });

  it("sends browser 429 visits to the 429 page", () => {
    const request = new Request("http://localhost:3000/api/resumes/1/pdf", {
      headers: { accept: "text/html" },
    });
    const response = rateLimitedApiResponse(new RateLimitError(12), request);
    assert.equal(response.status, 307);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:3000/429?next=%2Fapi%2Fresumes%2F1%2Fpdf&wait=12",
    );
  });
});
