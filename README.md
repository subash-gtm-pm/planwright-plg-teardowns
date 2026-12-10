# Planwright

[![CI](https://github.com/subash-gtm-pm/planwright-plg-teardowns/actions/workflows/ci.yml/badge.svg)](https://github.com/subash-gtm-pm/planwright-plg-teardowns/actions/workflows/ci.yml)
[![Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-1d5c3d)](.github/workflows/pages.yml)
[![License](https://img.shields.io/badge/license-MIT-8f3d1b)](LICENSE)
[![Verified](https://img.shields.io/badge/prices%20verified-2026--12--03-1c1612)](docs/methodology.md)

Live site: [https://subash-gtm-pm.github.io/planwright-plg-teardowns/](https://subash-gtm-pm.github.io/planwright-plg-teardowns/)

## In plain English

Planwright is a portfolio by Subash S that explains how three software companies charge their customers. It is for a recruiter who wants the point in a minute, and for a hiring manager who wants to see the work. Each company prices a different thing: Clay prices the data work, Cursor prices the person plus a usage allowance, and n8n prices a finished automation run. The numbers were copied from public pricing pages on 3 December 2026. If a price was not on the page, this site says so instead of guessing.

## GTM context

Go-to-market (GTM) is how a company finds buyers and turns that into revenue. Product-led growth (PLG) is the version where the product itself does a lot of the selling: someone can sign up, reach a useful moment, and pay without a sales call. The design of that path is the pricing page, the free tier, the meter (what actually increments the bill), and the moment the company asks a human to take over. Planwright reads those public surfaces the way a revenue architect would: what is the value metric, where does the price jump, and what can a buyer not forecast.

Clay, Cursor, and n8n were chosen because their meters are genuinely different. Perplexity was the preferred third company. On 3 December 2026, `curl` to its pricing URLs returned HTTP 403, so n8n replaced it. That substitution is recorded in `data/pricing/n8n.json` and in the n8n teardown. Nothing from a blocked page is used as a fact.

## Roles this demonstrates

These are the seats the work actually speaks to.

- **GTM engineer.** The teardowns connect packaging, the onboarding path, and the upgrade trigger, and they propose three experiments each, with a metric and no fake result.
- **Revenue architect, pricing and packaging.** The comparison is about meters, fences, annual discounts, overage, and where a self-serve plan hands off to sales.
- **Product marketing lead for monetization.** The write-ups treat the pricing page as a piece of communication: what the card says, what the FAQ says, and what a buyer still cannot answer.

It is not a sample for a quota-carrying sales role, a customer-success role, or a general software-engineering hire. The tests and the static site are how the analysis stays checkable.

## Why the numbers are handled this way

A sentence that says “I think about pricing” is not the work. The work is fetching the page, keeping both figures when the card and the FAQ disagree, and refusing to type an enterprise price the vendor did not print. The simulator lets a reader move team size, monthly volume, and annual versus monthly billing, and watch the quoted plan change. Assumptions are labeled. Missing prices stay blank.

## Results at a glance

Verified 3 December 2026. These are the figures a reader should remember. Full ladders are in `data/pricing`.

| | Clay | Cursor, as resolved | n8n |
| --- | --- | --- | --- |
| Meter | Actions + data credits | Seat + weekly first-party pool | Workflow executions |
| Seats | Unlimited | Per active seat on Teams | Unlimited users |
| Price a buyer sees first | Launch card $167/mo annual, FAQ $185/mo. Growth card $446/mo annual, FAQ $495/mo | Plus $8, Premium $30, Super $100, Ultra $200 per month | Cards: Starter €20, Pro €50, Business €667 per month, billed annually |
| Annual | Toggle says save 10%. Card headlines match the starter sliders added together | Individual annual totals $80, $300, $1,000, $2,000. Teams annual price not publicly listed | Toggle says save 17%. Catalog annual totals are ten times the monthly price |
| Rolls | Data credits, capped. Actions do not | Included usage does not. Prepaid credit expires in 365 days | Executions reset on the 1st. Assistant credits do not roll |
| Overage | 30% premium on data-credit top-ups. No action top-up | API list price from prepaid credit. Pool dollar size not publicly listed. Teams token rate $0.25 per million tokens | Pro-2 monthly: €2 per 1,000 extra executions, up to 500,000. Annual add-on price not publicly listed |
| Enterprise | Custom (contact sales) | Custom (contact sales). This is where usage is pooled | Custom (contact sales) |

## How it's built

Public pages were read once, on 3 December 2026, and written down as claims. The site does not call those vendors when you open it. The same JSON feeds the calculator and the tests. The teardown essays are Markdown, rendered by the site.

```mermaid
flowchart TD
  pages["Public pricing pages, retrieved 2026-12-03"] --> clay["data/pricing/clay.json"]
  pages --> cursor["data/pricing/cursor.json"]
  pages --> n8njson["data/pricing/n8n.json"]
  clay --> sim["src/lib/simulate.ts"]
  cursor --> sim
  n8njson --> sim
  clay --> schema["tests/pricing-schema.test.ts"]
  cursor --> schema
  n8njson --> schema
  essays["teardowns/clay.md, cursor.md, n8n.md"] --> prose["tests/prose-prices.test.ts"]
  clay --> prose
  essays --> app["src/main.ts"]
  sim --> app
  diagrams["src/diagrams.ts"] --> app
  app --> vite["vite build, output in dist/"]
  schema --> ci[".github/workflows/ci.yml"]
  prose --> ci
  calc["tests/simulate.test.ts"] --> ci
  vite --> ci
  vite --> pageswf[".github/workflows/pages.yml"]
  pageswf --> live["GitHub Pages"]
```

`src/diagrams.ts` draws each company’s monetization loop as SVG on the landing page. Each teardown also includes a Mermaid diagram of that loop. `scripts/check-dist.mjs` checks that the built `index.html` points at files that exist.

## Sources and method

The full rubric is [docs/methodology.md](docs/methodology.md). The short version:

- **Public and sourced.** Every numeric claim in `data/pricing/*.json` has `source_url` and `verified_date`. The date for this release is `2026-12-03`. The retrieval log (requested URL, URL after redirects, HTTP status) sits on each file. The Sources page on the site lists them.
- **Conflicts are kept.** If two public sentences disagree, both are stored. Clay’s Launch card prints a “3K” credit label beside a 2,500 slider. The calculator uses 2,500 because the slider, the FAQ, and the docs agree, and the teardown says so.
- **Analysis.** The verdict in each teardown — what works, where money is left on the table, and the three experiments — is judgment. It is not a vendor statistic and it is not a test result. Experiments name a metric. They do not claim the metric moved.
- **Assumptions.** The simulator’s credits-per-record, actions-per-record, and the optional Cursor “dollars per run” and “Plus pool in dollars” are inputs you set. They are labeled in the interface. Clay’s own docs say a fully enriched record typically costs 6–20 data credits. Picking a point in that band is still your assumption. Dividing a published annual total by 12 is arithmetic on a published number, labeled calculated, not a second listed price.
- **Not invented.** Enterprise dollar prices, the dollar size of Cursor’s weekly pool, a Teams annual discount, and the price of extra executions on n8n’s annual Pro-2 plan are not in the data, because the pages do not state them.

| Company | How it was researched | What is a fact | What is analysis or an assumption |
| --- | --- | --- | --- |
| Clay | `curl` and a reader fetch of the pricing page and two Clay docs. | Plan names, slider prices, allowances, the 30% top-up rule, rollover language, the 14-day trial. | Which rung a buyer should pick for a volume you type. The top-up dollar band, because Clay does not print the unit the 30% applies to. |
| Cursor | `curl` of `cursor.com` pricing URLs. They redirected to `grok.com` and `docs.grok.com`. The resolved pages are the source. | Seat prices, annual totals for individual plans, usage multipliers, the token rate, the 365-day credit expiry. | Any overage in dollars. That requires a pool size the pages do not publish, so the simulator waits until you type one. |
| n8n | `curl` of the pricing page and three help articles, after Perplexity returned HTTP 403. | Card prices, the embedded catalog of monthly prices and execution stops, the €2 pack, assistant-credit counts, trial limits. | Whether a team “should” self-host. The Startup 50% offer applies in the simulator only when you turn it on. Eligibility is not checked. |

## Run it locally

These are the commands in `.github/workflows/ci.yml` and `.github/workflows/pages.yml`. They were run on this tree before the explanation pass was committed.

```bash
npm ci
npm run lint
npm test
npm run build
npm run check:dist
```

To serve the site after that build:

```bash
npm run preview -- --host 127.0.0.1 --port 4731
```

Open [http://127.0.0.1:4731](http://127.0.0.1:4731). `make demo` runs the tests, the build, the dist check, and then that preview server.

```bash
make demo
```

Docker, same tests and build, then the preview server:

```bash
docker build -t planwright .
docker run --rm -p 4731:4731 planwright
```

## Project tree

```
.
├── data/pricing/          Clay, Cursor, and n8n claims
├── teardowns/             The three deep-dives
├── src/                   Vite site and the calculator
├── tests/                 Schema, calculator, prose price checks
├── docs/methodology.md    Rubric and sourcing rules
├── docs/guide.md          Decisions, limits, next steps, glossary
├── docs/BUILD_GUIDE.md    How the research and the build were done
├── .github/workflows/     CI and GitHub Pages
├── Makefile               make demo
└── Dockerfile
```

## Tests

```bash
npm test          # schema, calculator, prose
npm run lint
npm run build && npm run check:dist
```

`tests/pricing-schema.test.ts` fails if a numeric claim has no `source_url` or the wrong date. `tests/simulate.test.ts` locks the published bundles and the paths that must stay blank. `tests/prose-prices.test.ts` fails if a teardown introduces a dollar or euro amount that is not in the JSON.

## Deploy

1. Push to `main`.
2. In the GitHub repository, set **Settings → Pages → Source** to **GitHub Actions**.
3. `.github/workflows/pages.yml` builds `dist` and deploys it. The `base` in Vite is `./`, so the site also works from a project subpath.

## Troubleshooting

| Symptom | What it means |
| --- | --- |
| A price on the live vendor site differs from Planwright | The vendor changed it after 2026-12-03. Re-fetch, update the claim, change `verified_date`, and say so in the changelog. |
| Cursor “looks like Grok” | That is what `cursor.com/pricing` served on the verification date, after redirect. The teardown documents the redirect. |
| Simulator says Cursor overage is not computed | The weekly pool has no public dollar size. Turn on illustrative usage and type your own assumptions. They are labeled. |
| n8n annual quote above 50,000 executions is blank | The support article says that add-on is not self-serve on annual plans, and it does not list the price. |
| `npm run check:dist` fails | Build first. The checker reads `dist/index.html`. |

## Design decisions, limits, and glossary

The site’s **How to read** page, and [docs/guide.md](docs/guide.md), cover why the repo is shaped this way, what it cannot answer, what I would add next, and a glossary of the PLG and pricing words used in the teardowns.

## Roadmap

- Re-verify the three pricing pages on a set cadence and keep a dated diff of claims.
- Add a fourth architecture only when its pricing URL returns the page, with the same source rule.
- Let the simulator compare a mixed Cursor seat roster (three Premium, one Super) using the published per-seat prices. Still no invented pool.

## License

[MIT](LICENSE). Company names and prices belong to their owners. This is an independent portfolio.
