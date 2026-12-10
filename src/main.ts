import "./styles.css";
import { marked } from "marked";
import clayMd from "../teardowns/clay.md?raw";
import cursorMd from "../teardowns/cursor.md?raw";
import n8nMd from "../teardowns/n8n.md?raw";
import guideMd from "../docs/guide.md?raw";
import clay from "../data/pricing/clay.json";
import cursor from "../data/pricing/cursor.json";
import n8n from "../data/pricing/n8n.json";
import { mustNumber } from "./lib/claims";
import { money } from "./lib/format";
import { defaultInput, simulate } from "./lib/simulate";
import type { CompanyQuote, LineItem, SimInput } from "./lib/types";
import { arrowDefs, clayLoop, cursorLoop, n8nLoop } from "./diagrams";

marked.setOptions({ gfm: true, breaks: false });

const routes = [
  { href: "#/", id: "home", label: "Architectures" },
  { href: "#/clay", id: "clay", label: "Clay" },
  { href: "#/cursor", id: "cursor", label: "Cursor" },
  { href: "#/n8n", id: "n8n", label: "n8n" },
  { href: "#/simulator", id: "simulator", label: "Simulator" },
  { href: "#/guide", id: "guide", label: "How to read" },
  { href: "#/sources", id: "sources", label: "Sources" },
];

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Missing #app");

window.addEventListener("hashchange", () => draw());
draw();

function routeId(): string {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  if (hash === "/" || hash === "") return "home";
  const cleaned = hash.replace(/^\//, "");
  return routes.some((route) => route.id === cleaned) ? cleaned : "home";
}

function draw(): void {
  const id = routeId();
  app!.innerHTML = shell(id, page(id));
  const node = app!.querySelector<HTMLElement>("#view");
  if (!node) return;
  if (id === "simulator") wireSimulator(node);
  void renderMermaid(node);
}

function shell(id: string, body: string): string {
  const nav = routes
    .map(
      (route) =>
        `<a href="${route.href}" ${route.id === id ? 'aria-current="page"' : ""}>${route.label}</a>`,
    )
    .join("");
  return `
  <div class="shell">
    <a class="skip" href="#view">Skip to content</a>
    <header class="top">
      <a class="brand" href="#/">
        <strong>PLANWRIGHT</strong>
        <span>Subash S · Revenue architecture</span>
      </a>
      <nav class="nav" aria-label="Primary">${nav}</nav>
    </header>
    ${arrowDefs()}
    <main id="view">${body}</main>
    <footer class="footer">
      <div>Planwright · public pricing teardowns verified 3 December 2026. Simulated usage is labeled every time it appears.</div>
      <div>Clay, Cursor, Grok, and n8n are trademarks of their owners. This is an independent portfolio, not an official critique they commissioned.</div>
    </footer>
  </div>`;
}

function page(id: string): string {
  if (id === "clay") return teardownPage("Clay", clayMd);
  if (id === "cursor") return teardownPage("Cursor", cursorMd);
  if (id === "n8n") return teardownPage("n8n", n8nMd);
  if (id === "simulator") return simulatorPage();
  if (id === "guide") return teardownPage("How to read", guideMd, "Start here");
  if (id === "sources") return sourcesPage();
  return homePage();
}

function homePage(): string {
  const launch = mustNumber(clay, "clay.launch.card_headline_annual_usd_per_month").value;
  const growth = mustNumber(clay, "clay.growth.card_headline_annual_usd_per_month").value;
  const plus = mustNumber(cursor, "cursor.plus.monthly").value;
  const premium = mustNumber(cursor, "cursor.premium.monthly").value;
  const starter = mustNumber(n8n, "n8n.card.starter_annual_monthly_equivalent").value;
  const pro = mustNumber(n8n, "n8n.card.pro_annual_monthly_equivalent").value;
  return `
    <section class="hero">
      <div>
        <p class="kicker">Portfolio 12 · PLG and pricing teardowns</p>
        <h1>Three meters. Three ways a pricing page hides the bill.</h1>
        <p class="dek">Planwright is Subash S’s portfolio of how three software companies charge. Clay prices the data work, Cursor prices the person plus a usage allowance, and n8n prices a finished automation run. Every figure was copied from a public page on 3 December 2026. If the page did not state a price, this site leaves it blank.</p>
      </div>
      <aside class="stamp">
        <strong>One minute, or ten</strong>
        <p>A recruiter can stop after the three cards and the table. A hiring lead should open one teardown, move the simulator, then read <a href="#/guide">How to read</a>. Same site on GitHub Pages: <a href="https://subash-gtm-pm.github.io/planwright-plg-teardowns/">planwright-plg-teardowns</a>.</p>
      </aside>
    </section>
    <section class="section">
      <h2>Who this is for</h2>
      <p>The work is aimed at a GTM engineer seat, a revenue architect who owns pricing and packaging, and a product marketing lead reviewing a monetization story. GTM means go-to-market: how a company finds buyers and gets paid. PLG, product-led growth, means the product does a lot of that selling before a salesperson joins. The tests and the static site are how the analysis stays checkable. They are not an application for a general software-engineering role.</p>
    </section>
    <section class="grid-3">
      <article class="card">
        <span class="pill verified">Unlimited seats</span>
        <h2>Clay</h2>
        <p>Actions measure platform capacity and expire. Data credits buy marketplace data and can roll. The card says ${money(launch, "USD")}/mo and ${money(growth, "USD")}/mo on annual. The FAQ starts those same bundles at ${money(mustNumber(clay, "clay.launch.faq_starting_monthly_usd").value, "USD")} and ${money(mustNumber(clay, "clay.growth.faq_starting_monthly_usd").value, "USD")} monthly.</p>
        <p><a href="#/clay">Read the Clay teardown</a></p>
      </article>
      <article class="card">
        <span class="pill verified">Per active seat</span>
        <h2>Cursor</h2>
        <p>On this date cursor.com/pricing resolved to grok.com/pricing. The coding product is sold as Grok Build inside The X Subscription. Plus is ${money(plus, "USD")}/mo. Premium is ${money(premium, "USD")}/mo and 4× the unpublished Plus pool. Teams do not share weekly pools. Enterprise does.</p>
        <p><a href="#/cursor">Read the Cursor teardown</a></p>
      </article>
      <article class="card">
        <span class="pill verified">Per execution</span>
        <h2>n8n</h2>
        <p>Users, workflows, and steps are unlimited. A finished run is one execution. The rendered cards show Starter at ${money(starter, "EUR")}/mo and Pro at ${money(pro, "EUR")}/mo, both billed annually. The monthly euro prices live in the page catalog, not on those cards.</p>
        <p><a href="#/n8n">Read the n8n teardown</a></p>
      </article>
    </section>
    <section class="section">
      <h2>Side by side</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Question</th><th>Clay</th><th>Cursor / Grok Build</th><th>n8n</th></tr>
          </thead>
          <tbody>
            <tr><td>Value metric</td><td>Actions plus data credits</td><td>Seat, then a weekly first-party pool</td><td>Workflow executions</td></tr>
            <tr><td>Seat model</td><td>Unlimited seats on every plan</td><td>Per active paid seat on Teams. Plus is individual only.</td><td>Unlimited users</td></tr>
            <tr><td>Anchor a buyer sees first</td><td>Growth, marked Recommended, at ${money(growth, "USD")}/mo annual</td><td>Super marked Most popular at ${money(mustNumber(cursor, "cursor.super.monthly").value, "USD")}/mo</td><td>Annual prices, toggle labeled Save 17%</td></tr>
            <tr><td>What rolls</td><td>Data credits, capped. Actions reset.</td><td>Included usage does not roll. Prepaid credit lasts 365 days.</td><td>Executions reset on the 1st. Assistant credits do not roll.</td></tr>
            <tr><td>Overage</td><td>Data credits at a 30% premium. Actions have no top-up.</td><td>Prepaid credit at API list price. Pool size in dollars is not publicly listed.</td><td>Pro-2 monthly: €2 per 1,000 extra executions. Starter cap amount is not publicly listed.</td></tr>
            <tr><td>Enterprise gate</td><td>SSO, warehouse, bulk over 50,000 rows, credit budgets. Price is custom.</td><td>Pooled usage, SCIM, invoice. Price is custom.</td><td>Above 500,000 cloud executions, or governance and an SLA. Price is custom.</td></tr>
          </tbody>
        </table>
      </div>
      <p class="table-note">Public packaging only. Blank dollar amounts are labeled rather than estimated.</p>
    </section>
    <section class="section">
      <h2>Monetization loops</h2>
      <div class="diagrams">
        <figure class="diagram">${clayLoop()}<h3>Clay</h3><p>Capacity expires. The data wallet can be banked. The published sliders, not a seat count, decide when sales gets the conversation.</p></figure>
        <figure class="diagram">${cursorLoop()}<h3>Cursor</h3><p>The seat buys a private weekly pool. The shared object is the prepaid balance. Pooling the pool itself is the enterprise product.</p></figure>
        <figure class="diagram">${n8nLoop()}<h3>n8n</h3><p>The builder is unpaid. The run is the product. A second credit exists for the assistant and is easy to confuse with the execution meter.</p></figure>
      </div>
    </section>
    <section class="section grid-2">
      <article class="card">
        <h2>What a hiring manager can do here</h2>
        <p>Open the simulator, set a team size and a monthly volume, and switch annual versus monthly. Clay and n8n will move on published rungs. Cursor will show the seat bill immediately and will refuse to invent an overage until you type an assumption.</p>
        <p><a href="#/simulator">Open the unit-economics simulator</a></p>
      </article>
      <article class="card">
        <h2>What this portfolio will not do</h2>
        <p>It will not fill in an enterprise price, a Cursor weekly-pool dollar value, or an n8n annual add-on rate. Those are not on the pages. The methodology is in the repo under docs/methodology.md.</p>
        <p><a href="#/sources">See every source URL</a></p>
      </article>
    </section>
  `;
}

function teardownPage(title: string, markdown: string, kicker = "verified 3 Dec 2026"): string {
  const html = marked.parse(markdown, { async: false }) as string;
  const withDiagrams = html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    (_match, code: string) => `<div class="mermaid">${decode(code)}</div>`,
  );
  return `<article class="prose"><p class="kicker">${title} · ${kicker}</p>${withDiagrams}</article>`;
}

function decode(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');
}

async function renderMermaid(root: ParentNode): Promise<void> {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(".mermaid"));
  if (nodes.length === 0) return;
  try {
    const mermaid = (await import("mermaid")).default;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        background: "#f7f1e6",
        primaryColor: "#f7f1e6",
        primaryTextColor: "#1c1612",
        primaryBorderColor: "#1c1612",
        lineColor: "#8f3d1b",
        fontFamily: "Georgia, serif",
      },
    });
    await mermaid.run({ nodes });
  } catch (error) {
    nodes.forEach((node) => {
      node.innerHTML = `<pre>${node.textContent ?? "Diagram failed to render."}</pre>`;
    });
    console.error(error);
  }
}

function simulatorPage(): string {
  return `
    <p class="kicker">Unit economics</p>
    <h1>Credit burn, without pretending the assumptions are invoices.</h1>
    <p class="dek">Team size, monthly runs, and billing cadence are the controls. Clay treats a run as an enriched record. n8n treats it as one workflow execution. Cursor cannot price a run until you supply a dollar assumption, because the weekly pool has no public dollar size.</p>
    <div class="sim-layout">
      <form class="panel" id="sim-form">
        <label for="team">Team size</label>
        <input id="team" name="team" type="number" min="1" step="1" value="${defaultInput.teamSize}" />
        <label for="runs">Monthly runs</label>
        <input id="runs" name="runs" type="number" min="0" step="1" value="${defaultInput.monthlyRuns}" />
        <p class="hint">Clay: enriched records. n8n: workflow executions. Cursor: agent runs, priced only under illustrative assumptions.</p>
        <label>Billing</label>
        <div class="seg" role="group" aria-label="Billing cadence">
          <button type="button" id="bill-monthly" aria-pressed="true">Monthly</button>
          <button type="button" id="bill-annual" aria-pressed="false">Annual</button>
        </div>
        <fieldset>
          <legend>Clay assumptions</legend>
          <label for="credits">Data credits per record</label>
          <input id="credits" type="number" min="0" step="1" value="${defaultInput.clay.creditsPerRecord}" />
          <p class="hint">Clay says a fully enriched record typically costs 6–20 data credits. The number in this box is your choice inside or outside that band.</p>
          <label for="actions">Actions per record</label>
          <input id="actions" type="number" min="0" step="1" value="${defaultInput.clay.actionsPerRecord}" />
          <p class="hint">Assumption: one enrichment action plus one export. Clay prices those as separate actions. It does not sell them as a bundle.</p>
          <label class="check"><input id="growth" type="checkbox" /> Require CRM, HTTP API, or web intent (Growth fence)</label>
        </fieldset>
        <fieldset>
          <legend>Cursor assumptions</legend>
          <label class="check"><input id="illustrative" type="checkbox" /> Turn on illustrative usage</label>
          <p class="hint">Off by default. Seat prices stay verified either way. Overage appears only after you set both fields below.</p>
          <label for="usd">Assumed $ per run</label>
          <input id="usd" type="number" min="0" step="0.01" placeholder="Not a Cursor price" />
          <label for="pool">Assumed Plus weekly pool, $</label>
          <input id="pool" type="number" min="0" step="1" placeholder="Not publicly listed" />
          <label for="share">First-party share of that spend</label>
          <input id="share" type="number" min="0" max="1" step="0.05" value="1" />
        </fieldset>
        <fieldset>
          <legend>n8n path</legend>
          <label class="check"><input id="hosted" type="checkbox" /> Quote self-hosted Business instead of Cloud</label>
          <label class="check"><input id="startup" type="checkbox" /> Apply the published 50% Startup offer</label>
          <p class="hint">Startup eligibility is “under 20 employees, if you qualify.” This switch does not check that.</p>
        </fieldset>
      </form>
      <div>
        <div id="sim-error"></div>
        <div id="sim-results" class="results" aria-live="polite"></div>
      </div>
    </div>
  `;
}

function wireSimulator(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>("#sim-form");
  const results = root.querySelector<HTMLElement>("#sim-results");
  const error = root.querySelector<HTMLElement>("#sim-error");
  if (!form || !results || !error) return;
  let cadence: SimInput["cadence"] = "monthly";
  const monthly = root.querySelector<HTMLButtonElement>("#bill-monthly");
  const annual = root.querySelector<HTMLButtonElement>("#bill-annual");
  const refresh = () => {
    monthly!.setAttribute("aria-pressed", cadence === "monthly" ? "true" : "false");
    annual!.setAttribute("aria-pressed", cadence === "annual" ? "true" : "false");
    const input = readInput(root, cadence);
    const quote = simulate(input);
    if (!quote.ok) {
      error.innerHTML = `<div class="error">${quote.errors.map((item) => `<p>${escapeHtml(item)}</p>`).join("")}</div>`;
      results.innerHTML = "";
      return;
    }
    error.innerHTML = "";
    results.innerHTML = [quote.clay, quote.cursor, quote.n8n].map(quoteCard).join("");
  };
  monthly?.addEventListener("click", () => {
    cadence = "monthly";
    refresh();
  });
  annual?.addEventListener("click", () => {
    cadence = "annual";
    refresh();
  });
  form.addEventListener("input", refresh);
  refresh();
}

function readInput(root: ParentNode, cadence: SimInput["cadence"]): SimInput {
  const numFrom = (id: string) => Number((root.querySelector<HTMLInputElement>(`#${id}`)?.value ?? "").trim());
  const checked = (id: string) => Boolean(root.querySelector<HTMLInputElement>(`#${id}`)?.checked);
  const usdRaw = root.querySelector<HTMLInputElement>("#usd")?.value ?? "";
  const poolRaw = root.querySelector<HTMLInputElement>("#pool")?.value ?? "";
  return {
    teamSize: numFrom("team"),
    monthlyRuns: numFrom("runs"),
    cadence,
    clay: {
      creditsPerRecord: numFrom("credits"),
      actionsPerRecord: numFrom("actions"),
      requiresGrowthFeatures: checked("growth"),
    },
    cursor: {
      illustrative: checked("illustrative"),
      usdPerRun: usdRaw === "" ? null : Number(usdRaw),
      plusWeeklyPoolUsd: poolRaw === "" ? null : Number(poolRaw),
      firstPartyShare: numFrom("share"),
      seatTier: "auto",
    },
    n8n: {
      hosting: checked("hosted") ? "self_hosted" : "cloud",
      startupDiscount: checked("startup"),
    },
  };
}

function quoteCard(quote: CompanyQuote): string {
  const cost = quote.monthlyCost === null ? "Not publicly listed" : money(quote.monthlyCost, quote.currency);
  const seat = quote.perSeat === null ? "—" : `${money(quote.perSeat, quote.currency)} / seat`;
  const over =
    quote.overage === null ? "Not computed from a public rate" : money(quote.overage, quote.currency);
  return `
    <article class="quote">
      <span class="pill verified">${escapeHtml(quote.company)}</span>
      <h2>${escapeHtml(quote.planName)}</h2>
      <p class="price">${cost}<span style="font-size:1rem;color:#5c534b"> / month</span></p>
      <p class="meta">${seat} · overage ${over} · ${escapeHtml(billingNote(quote))}</p>
      <p>${escapeHtml(quote.allowanceSummary)}</p>
      <p>${escapeHtml(quote.overageLabel)}</p>
      <p><strong>Breakpoint.</strong> ${escapeHtml(quote.breakpoint)}</p>
      <ul class="lines">
        ${quote.lines.map(lineItem).join("")}
      </ul>
    </article>`;
}

/**
 * Teams have no published annual price. Saying "annual" next to the monthly seat rate
 * would look like a discount had been applied. This note says the monthly rate was kept.
 */
function billingNote(quote: CompanyQuote): string {
  const keptMonthly = quote.lines.some((line) => line.detail.includes("Teams annual price is not publicly listed"));
  if (keptMonthly) return "monthly seat rate kept — Teams annual price is not public";
  return quote.cadence === "annual" ? "billed annually" : "billed monthly";
}

function lineItem(line: LineItem): string {
  return `<li><span class="pill ${line.kind}">${line.kind}</span> <strong>${escapeHtml(line.label)}.</strong> ${escapeHtml(line.detail)}</li>`;
}

function sourcesPage(): string {
  const blocks = [clay, cursor, n8n]
    .map((file) => {
      const items = file.retrievals
        .map(
          (row) => `
          <li>
            <strong>${escapeHtml(file.company)}</strong>
            <div><a href="${row.effective_url}">${escapeHtml(row.effective_url)}</a></div>
            <div class="tag">Requested ${escapeHtml(row.requested_url)} · HTTP ${row.http_status} · ${row.retrieved_on} · ${escapeHtml(row.method)}</div>
          </li>`,
        )
        .join("");
      return items;
    })
    .join("");
  return `
    <p class="kicker">Retrieval log</p>
    <h1>Every page these numbers came from.</h1>
    <p class="dek">Retrieved 3 December 2026. Cursor URLs were requested on cursor.com and served, after redirect, on grok.com and docs.grok.com. Perplexity’s pricing and help URLs returned HTTP 403 to curl, so they are not sources for any figure.</p>
    <ul class="source-list">${blocks}</ul>
  `;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
