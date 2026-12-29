import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { homeJsonLd, publicPageMetadata, serializeJsonLd, signUpJsonLd } from "@/lib/seo";
import { absoluteUrl, siteTitle } from "@/lib/site";

describe("seo helpers", () => {
  it("builds absolute URLs from the site origin", () => {
    assert.equal(absoluteUrl("/"), absoluteUrl());
    assert.match(absoluteUrl("/sign-up"), /\/sign-up$/);
  });

  it("escapes JSON-LD so a tag cannot break out of the script", () => {
    const html = serializeJsonLd({ name: "<jobfitAI>" });
    assert.equal(html.includes("<"), false);
    assert.match(html, /\\u003cjobfitAI>/);
  });

  it("marks public pages indexable with a canonical path", () => {
    const metadata = publicPageMetadata({
      title: siteTitle,
      description: "Check the fit.",
      path: "/",
      absoluteTitle: true,
    });
    assert.deepEqual(metadata.alternates, { canonical: "/" });
    assert.equal(metadata.robots && typeof metadata.robots === "object" ? metadata.robots.index : null, true);
  });

  it("describes the home and sign-up pages for search engines", () => {
    const home = homeJsonLd();
    const types = home["@graph"].map((node) => node["@type"]);
    assert.deepEqual(types, [
      "Organization",
      "WebSite",
      "SoftwareApplication",
      "HowTo",
      "WebPage",
    ]);
    assert.equal(signUpJsonLd().url.endsWith("/sign-up"), true);
  });
});
