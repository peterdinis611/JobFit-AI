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

const KARIERA_HTML = `<!doctype html>
<html>
  <body>
    <h1>Špecialista plánovania výroby</h1>
    <div class="offer-company"><a href="/firma">Výrobný podnik, a.s.</a></div>
    <div class="offer-detail-content">
      Hľadáme špecialistu plánovania výroby. Požiadavky: prax v plánovaní, znalosť ERP a komunikácia so skladom.
      Náplň práce zahŕňa denný plán, kapacity a reporting pre vedenie závodu.
    </div>
  </body>
</html>`;

const INDEED_HTML = `<!doctype html>
<html>
  <body>
    <h1>Frontend Engineer</h1>
    <div data-testid="inlineHeader-companyName">Northwind</div>
    <div id="jobDescriptionText">Build React interfaces, own TypeScript delivery, and work with a shared design system across the product team.</div>
  </body>
</html>`;

const WTTJ_HTML = `<!doctype html>
<html>
  <head>
    <script type="application/ld+json">
      {
        "@type": "JobPosting",
        "title": "Sales Full Cycle",
        "description": "<p>Own the sales cycle from first call to signed restaurant group. The role needs field visits, pipeline hygiene, and clear follow-up.</p>",
        "hiringOrganization": { "@type": "Organization", "name": "Brigad" }
      }
    </script>
  </head>
  <body><h1>Sales Full Cycle</h1></body>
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
  it("accepts Kariera, Praca, Indeed, and Welcome to the Jungle posting links", () => {
    const kariera = parseBoardJobInput(
      "https://www.kariera.sk/pracovna-ponuka/1575877/specialista-planovania-vyroby-muz-zena-",
    );
    assert.equal(kariera.board, "kariera");
    assert.equal(
      kariera.sourceUrl,
      "https://kariera.zoznam.sk/pracovna-ponuka/1575877/specialista-planovania-vyroby-muz-zena-",
    );

    const praca = parseBoardJobInput("https://www.praca.sk/praca/acme/O5384606");
    assert.equal(praca.board, "profesia");
    assert.equal(praca.sourceUrl, "https://www.profesia.sk/praca/acme/O5384606");

    const indeed = parseBoardJobInput("https://cz.indeed.com/viewjob?jk=a1b2c3d4e5f60718");
    assert.equal(indeed.board, "indeed");
    assert.equal(indeed.sourceUrl, "https://cz.indeed.com/viewjob?jk=a1b2c3d4e5f60718");

    const wttj = parseBoardJobInput(
      "https://www.welcometothejungle.com/en/companies/brigad/jobs/sales-full-cycles-restauration-collective-h-f_paris",
    );
    assert.equal(wttj.board, "wttj");
    assert.equal(
      wttj.sourceUrl,
      "https://www.welcometothejungle.com/en/companies/brigad/jobs/sales-full-cycles-restauration-collective-h-f_paris",
    );
  });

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
    assert.throws(() => parseBoardJobInput("https://www.kariera.sk/"));
    assert.throws(() => parseBoardJobInput("https://www.indeed.com/jobs?q=react"));
    assert.throws(() => parseBoardJobInput("https://www.welcometothejungle.com/en/companies/brigad"));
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

  it("reads Kariera, Indeed, and Welcome to the Jungle openings", () => {
    const kariera = extractBoardJob(
      KARIERA_HTML,
      parseBoardJobInput("https://kariera.zoznam.sk/pracovna-ponuka/1575877/specialista-planovania-vyroby-muz-zena-"),
    );
    assert.ok(kariera);
    assert.equal(kariera.company, "Výrobný podnik, a.s.");
    assert.match(kariera.jobText, /plánovania výroby/);

    const indeed = extractBoardJob(
      INDEED_HTML,
      parseBoardJobInput("https://www.indeed.com/viewjob?jk=a1b2c3d4e5f60718"),
    );
    assert.ok(indeed);
    assert.equal(indeed.company, "Northwind");
    assert.match(indeed.jobText, /React interfaces/);

    const wttj = extractBoardJob(
      WTTJ_HTML,
      parseBoardJobInput(
        "https://www.welcometothejungle.com/en/companies/brigad/jobs/sales-full-cycles-restauration-collective-h-f_paris",
      ),
    );
    assert.ok(wttj);
    assert.equal(wttj.company, "Brigad");
    assert.match(wttj.jobText, /sales cycle/);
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

  it("refuses a job-board host that resolves to a private address", async () => {
    await assert.rejects(
      () =>
        fetchBoardJob("https://www.profesia.sk/praca/slovenske-elektrarne/O5384606", {
          lookup: async () => [{ address: "127.0.0.1" }],
          fetch: async () => new Response(PROFESIA_HTML, { status: 200 }),
        }),
      /could not be opened/,
    );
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
