# Planwright

[![CI](https://github.com/subash-gtm-pm/planwright-plg-teardowns/actions/workflows/ci.yml/badge.svg)](https://github.com/subash-gtm-pm/planwright-plg-teardowns/actions/workflows/ci.yml)
[![Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-1d5c3d)](.github/workflows/pages.yml)
[![License](https://img.shields.io/badge/license-MIT-8f3d1b)](LICENSE)
[![Verified](https://img.shields.io/badge/prices%20verified-2026--12--03-1c1612)](docs/methodology.md)

Public PLG and pricing teardowns by **Subash S**, a GTM engineer and revenue architect. Planwright reads three live pricing systems the way a hiring manager should be able to watch: sourced numbers, a comparison, and a calculator that is honest about what it is not allowed to invent.

Clay sells a platform action and a data credit, and gives seats away. Cursor, on the day this was built, redirected its pricing URL to Grok Build inside The X Subscription and sells a seat plus a weekly pool whose dollar size is not public. n8n sells the workflow execution, not the seat and not the step. Perplexity’s pricing URLs returned HTTP 403, so n8n is the third company.

## Why this exists

A generic writing sample says “I think about pricing.” This one shows the work: fetch the page, keep the conflict when the card and the FAQ disagree, and refuse to type an enterprise price that the vendor did not print. The simulator is there so a reader can move team size, volume, and billing cadence and see the upgrade breakpoint move with them.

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

## Architecture

```mermaid
flowchart TD
  pages["Public pages fetched 2026-12-03"] --> json["data/pricing/*.json"]
  json --> schema["Schema tests: source URL and date on every number"]
  json --> sim["src/lib/simulate.ts"]
  md["teardowns/*.md"] --> site["Vite static site"]
  sim --> site
  schema --> ci["GitHub Actions ci.yml"]
  site --> ci
  ci --> pagesDeploy["GitHub Pages via pages.yml"]
```

The landing page draws each monetization loop in SVG. Each teardown includes a Mermaid diagram of the same loop.

## Quickstart

```bash
npm ci
npm test
npm run lint
make demo
```

`make demo` runs the tests, builds the static site, and serves it at [http://127.0.0.1:4731](http://127.0.0.1:4731).

Docker:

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

## Roadmap

- Re-verify the three pricing pages on a set cadence and keep a dated diff of claims.
- Add a fourth architecture only when its pricing URL returns the page, with the same source rule.
- Let the simulator compare a mixed Cursor seat roster (three Premium, one Super) using the published per-seat prices. Still no invented pool.

## License

[MIT](LICENSE). Company names and prices belong to their owners. This is an independent portfolio.
