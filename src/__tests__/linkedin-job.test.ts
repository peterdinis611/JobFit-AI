import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractLinkedInJob,
  parseLinkedInJobInput,
  storedLinkedInJobUrl,
} from "@/lib/linkedin-job";
import { fetchLinkedInJob, isPublicAddress } from "@/lib/linkedin-job-fetch";

const JOB_HTML = `<!doctype html>
<html>
  <head>
    <title>Amazon hiring Software Development Engineer in Seattle | LinkedIn</title>
    <script type="application/ld+json">
      {
        "@type": "JobPosting",
        "title": "Software Development Engineer",
        "description": "<p>Design and develop scalable solutions using cloud-native architectures and microservices in a large distributed computing environment.</p><p>Experience with Java, Python, or TypeScript is required for this role.</p>",
        "hiringOrganization": { "@type": "Organization", "name": "Amazon" }
      }
    </script>
  </head>
  <body></body>
</html>`;

const GUEST_HTML = `
  <h2 class="top-card-layout__title">Frontend engineer</h2>
  <a class="topcard__org-name-link" href="/company/acme">Acme Studio</a>
  <div class="show-more-less-html__markup">
    <div>
      <p>Build the product UI with React, TypeScript, and a shared design system.</p>
      <ul><li>Ship accessible components</li><li>Review pull requests with the team</li></ul>
      <p>We need someone who can own the match workspace and keep the interface calm.</p>
    </div>
  </div>
`;

describe("parseLinkedInJobInput", () => {
  it("accepts a LinkedIn job view link and normalizes it", () => {
    const parsed = parseLinkedInJobInput(
      "https://www.linkedin.com/jobs/view/software-development-engineer-2026-us-at-amazon-4443043184?trk=public",
    );
    assert.equal(parsed.jobId, "4443043184");
    assert.equal(parsed.sourceUrl, "https://www.linkedin.com/jobs/view/4443043184");
    assert.equal(parsed.shortLink, false);
  });

  it("reads currentJobId from a collections link", () => {
    const parsed = parseLinkedInJobInput(
      "https://ca.linkedin.com/jobs/collections/recommended/?currentJobId=4436359377",
    );
    assert.equal(parsed.jobId, "4436359377");
  });

  it("accepts a short lnkd.in link for later resolution", () => {
    const parsed = parseLinkedInJobInput("https://lnkd.in/eXaMpLe");
    assert.equal(parsed.shortLink, true);
    assert.equal(parsed.jobId, "");
  });

  it("rejects other hosts, http, and links without a job id", () => {
    assert.throws(() => parseLinkedInJobInput("https://example.com/jobs/view/4443043184"));
    assert.throws(() => parseLinkedInJobInput("http://www.linkedin.com/jobs/view/4443043184"));
    assert.throws(() => parseLinkedInJobInput("https://www.linkedin.com/jobs/search/"));
    assert.throws(() => parseLinkedInJobInput("https://127.0.0.1/jobs/view/4443043184"));
  });

  it("keeps a canonical LinkedIn posting URL and drops unrelated links", () => {
    assert.equal(
      storedLinkedInJobUrl(
        "https://www.linkedin.com/jobs/view/software-development-engineer-2026-us-at-amazon-4443043184?trk=public",
      ),
      "https://www.linkedin.com/jobs/view/4443043184",
    );
    assert.equal(storedLinkedInJobUrl("https://example.com/jobs/1"), "");
    assert.equal(storedLinkedInJobUrl(""), "");
  });
});

describe("extractLinkedInJob", () => {
  it("reads JobPosting JSON-LD", () => {
    const job = extractLinkedInJob(JOB_HTML, "4443043184");
    assert.ok(job);
    assert.equal(job.jobTitle, "Software Development Engineer");
    assert.equal(job.company, "Amazon");
    assert.match(job.jobText, /cloud-native architectures/);
  });

  it("reads the public guest markup when JSON-LD is missing", () => {
    const job = extractLinkedInJob(GUEST_HTML, "111222333");
    assert.ok(job);
    assert.equal(job.jobTitle, "Frontend engineer");
    assert.equal(job.company, "Acme Studio");
    assert.match(job.jobText, /Ship accessible components/);
  });

  it("ignores a LinkedIn wall page", () => {
    const wall =
      '<html><head><meta http-equiv="refresh" content="1;url=https://www.linkedin.com" /></head></html>';
    assert.equal(extractLinkedInJob(wall, "4443043184"), null);
  });
});

describe("isPublicAddress", () => {
  it("allows public addresses and blocks private ones", () => {
    assert.equal(isPublicAddress("8.8.8.8"), true);
    assert.equal(isPublicAddress("127.0.0.1"), false);
    assert.equal(isPublicAddress("10.0.0.4"), false);
    assert.equal(isPublicAddress("192.168.1.9"), false);
    assert.equal(isPublicAddress("169.254.169.254"), false);
    assert.equal(isPublicAddress("::1"), false);
    assert.equal(isPublicAddress("::ffff:127.0.0.1"), false);
  });
});

describe("fetchLinkedInJob", () => {
  it("returns the parsed job from the guest page", async () => {
    const job = await fetchLinkedInJob("https://www.linkedin.com/jobs/view/4443043184", {
      lookup: async () => [{ address: "8.8.8.8" }],
      fetch: async (input) => {
        const url = String(input);
        if (url.includes("/jobs-guest/")) {
          return new Response(JOB_HTML, { status: 200, headers: { "content-type": "text/html" } });
        }
        return new Response("missing", { status: 404 });
      },
    });

    assert.equal(job.company, "Amazon");
    assert.equal(job.jobId, "4443043184");
  });

  it("refuses a redirect off LinkedIn", async () => {
    await assert.rejects(
      () =>
        fetchLinkedInJob("https://www.linkedin.com/jobs/view/4443043184", {
          lookup: async () => [{ address: "8.8.8.8" }],
          fetch: async () =>
            new Response(null, {
              status: 302,
              headers: { location: "https://evil.example/steal" },
            }),
        }),
      /could not be opened/,
    );
  });

  it("asks the user to paste when LinkedIn rate-limits the page", async () => {
    await assert.rejects(
      () =>
        fetchLinkedInJob("https://www.linkedin.com/jobs/view/4443043184", {
          lookup: async () => [{ address: "8.8.8.8" }],
          fetch: async () => new Response("slow down", { status: 429 }),
        }),
      /blocked this import/,
    );
  });
});
