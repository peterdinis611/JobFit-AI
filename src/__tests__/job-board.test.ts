import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractBoardJob,
  parseBoardJobInput,
  storedBoardJobUrl,
} from "@/lib/job-board";
import { fetchBoardJob } from "@/lib/job-board-fetch";
import { storedJobUrl } from "@/lib/job-import";

const PROFESIA_HTML = `<!doctype html>
<html>
  <head><title>Mechanik SKR | PROFESIA.SK</title></head>
  <body>
    <h1>Mechanik SKR (m/ž)</h1>
    <strong>Spoločnosť: </strong><a href="/praca/slovenske-elektrarne-a-s/C5070">Slovenské elektrárne, a.s.</a>
    <div class="se-offer-desc mb-4">Ako mechanik SKR budete pracovať s kalibračnou technikou a softvérom BEAMEX v jadrovej elektrárni.</div>
    <div class="details-desc">
      <ul>
        <li>Úplné stredné odborné vzdelanie s maturitou v elektrotechnickom odbore.</li>
        <li>Minimálne 2 roky odbornej praxe a platná vyhláška 508.</li>
      </ul>
    </div>
  </body>
</html>`;

const JOBS_HTML = `<!doctype html>
<html>
  <head>
    <title>Back-end Developer - Detail pozice | DERTOUR</title>
    <script type="application/ld+json">
      {
        "@type": "JobPosting",
        "title": "Back-end Developer (.NET / C#)",
        "description": "<p>Vyvíjíme vlastní rezervační systém a hledáme člověka, který navrhne backendové služby, API a práci s daty.</p><p>Požadujeme zkušenost s C#, .NET a návrhem robustních služeb.</p>",
        "hiringOrganization": { "@type": "Organization", "name": "DERTOUR CZ a.s." }
      }
    </script>
  </head>
  <body></body>
</html>`;

const STARTUP_HTML = `<!doctype html>
<html>
  <head>
    <script type="application/ld+json">
      [
        { "@type": "WebSite", "name": "StartupJobs.cz" },
        {
          "@type": "JobPosting",
          "title": "Senior backend engineer",
          "description": "<p>Stavíme e-commerce platformu a hledáme backend engineera pro PHP, GCP a interní automatizaci.</p><p>Práce zahrnuje návrh API, provoz služeb a spolupráci s produktem.</p>",
          "hiringOrganization": "Mixit s.r.o."
        }
      ]
    </script>
  </head>
  <body><h1>Senior backend engineer</h1></body>
</html>`;

describe("parseBoardJobInput", () => {
  it("accepts Profesia, Jobs.cz, and StartupJobs posting links", () => {
    const profesia = parseBoardJobInput(
      "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606?utm=1",
    );
    assert.equal(profesia.board, "profesia");
    assert.equal(profesia.sourceUrl, "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606");

    const jobs = parseBoardJobInput("https://www.jobs.cz/rpd/2001612875/");
    assert.equal(jobs.sourceUrl, "https://www.jobs.cz/rpd/2001612875/");

    const companyJob = parseBoardJobInput(
      "https://dertour.jobs.cz/detail-pozice?r=detail&id=2001612875",
    );
    assert.equal(companyJob.sourceUrl, "https://www.jobs.cz/rpd/2001612875/");

    const startup = parseBoardJobInput(
      "https://www.startupjobs.cz/nabidka/110343/it-product-project-manager-e-commerce-ai-first",
    );
    assert.equal(
      startup.sourceUrl,
      "https://www.startupjobs.cz/nabidka/110343/it-product-project-manager-e-commerce-ai-first",
    );
  });

  it("rejects search pages, company listings, http, and other hosts", () => {
    assert.throws(() => parseBoardJobInput("https://www.profesia.sk/praca/"));
    assert.throws(() => parseBoardJobInput("https://www.jobs.cz/prace/"));
    assert.throws(() => parseBoardJobInput("https://www.jobs.cz/fp/seyfor-a-s-5591518/prace/"));
    assert.throws(() => parseBoardJobInput("https://www.startupjobs.cz/nabidky"));
    assert.throws(() => parseBoardJobInput("http://www.profesia.sk/praca/slovenske-elektrarne/O5384606"));
    assert.throws(() => parseBoardJobInput("https://example.com/praca/acme/O5384606"));
    assert.throws(() => parseBoardJobInput("https://jobs.cz.evil.example/rpd/2001612875/"));
  });

  it("keeps a canonical board URL and still stores LinkedIn links", () => {
    assert.equal(
      storedBoardJobUrl("https://profesia.sk/praca/slovenske-elektrarne/O5384606"),
      "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606",
    );
    assert.equal(storedJobUrl("https://example.com/jobs/1"), "");
    assert.equal(
      storedJobUrl("https://www.linkedin.com/jobs/view/4443043184"),
      "https://www.linkedin.com/jobs/view/4443043184",
    );
    assert.equal(
      storedJobUrl("https://www.startupjobs.cz/nabidka/110343/senior-backend-engineer"),
      "https://www.startupjobs.cz/nabidka/110343/senior-backend-engineer",
    );
  });
});

describe("extractBoardJob", () => {
  it("reads a Profesia opening from the public markup", () => {
    const ref = parseBoardJobInput("https://www.profesia.sk/praca/slovenske-elektrarne/O5384606");
    const job = extractBoardJob(PROFESIA_HTML, ref);
    assert.ok(job);
    assert.equal(job.jobTitle, "Mechanik SKR (m/ž)");
    assert.equal(job.company, "Slovenské elektrárne, a.s.");
    assert.match(job.jobText, /kalibračnou technikou/);
    assert.match(job.jobText, /odbornej praxe/);
  });

  it("reads Jobs.cz and StartupJobs openings from JobPosting data", () => {
    const jobs = extractBoardJob(JOBS_HTML, parseBoardJobInput("https://www.jobs.cz/rpd/2001612875/"));
    assert.ok(jobs);
    assert.equal(jobs.company, "DERTOUR CZ a.s.");
    assert.match(jobs.jobText, /rezervační systém/);

    const startup = extractBoardJob(
      STARTUP_HTML,
      parseBoardJobInput("https://www.startupjobs.cz/nabidka/110343/senior-backend-engineer"),
    );
    assert.ok(startup);
    assert.equal(startup.company, "Mixit s.r.o.");
    assert.match(startup.jobText, /e-commerce platformu/);
  });
});

describe("fetchBoardJob", () => {
  it("follows a Jobs.cz redirect that stays on jobs.cz", async () => {
    const job = await fetchBoardJob("https://www.jobs.cz/rpd/2001612875/", {
      lookup: async () => [{ address: "8.8.8.8" }],
      fetch: async (input) => {
        const url = String(input);
        if (url.includes("/rpd/2001612875")) {
          return new Response(null, {
            status: 302,
            headers: { location: "https://dertour.jobs.cz/detail-pozice?id=2001612875" },
          });
        }
        return new Response(JOBS_HTML, { status: 200, headers: { "content-type": "text/html" } });
      },
    });

    assert.equal(job.company, "DERTOUR CZ a.s.");
    assert.equal(job.sourceUrl, "https://www.jobs.cz/rpd/2001612875/");
  });

  it("refuses a redirect off the allowed job boards", async () => {
    await assert.rejects(
      () =>
        fetchBoardJob("https://www.profesia.sk/praca/slovenske-elektrarne/O5384606", {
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
});
