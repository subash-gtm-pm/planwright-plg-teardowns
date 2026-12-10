# How to read Planwright

Two ways through the same site.

**One minute.** Read “In plain English” on the home page, then the three company cards and the comparison table. You will know what each company charges for, and that missing prices are left blank.

**Ten minutes.** Read one teardown from Context through the verdict. Open the simulator, change team size and monthly runs, and switch annual versus monthly. Then read the sections below: how a fact differs from an opinion, what the design refuses to do, and the glossary.

The canonical URL is [https://subash-gtm-pm.github.io/planwright-plg-teardowns/](https://subash-gtm-pm.github.io/planwright-plg-teardowns/).

## How it's built

The site is a static build. Opening it does not call Clay, Cursor, or n8n. Prices were copied into JSON on 3 December 2026.

```mermaid
flowchart TD
  pages["Public pricing pages, retrieved 2026-12-03"] --> clay["data/pricing/clay.json"]
  pages --> cursor["data/pricing/cursor.json"]
  pages --> n8njson["data/pricing/n8n.json"]
  clay --> sim["src/lib/simulate.ts"]
  cursor --> sim
  n8njson --> sim
  clay --> schema["tests/pricing-schema.test.ts"]
  essays["teardowns/clay.md, cursor.md, n8n.md"] --> app["src/main.ts"]
  sim --> app
  diagrams["src/diagrams.ts"] --> app
  app --> vite["vite build writes dist/"]
  schema --> ci[".github/workflows/ci.yml"]
  vite --> pageswf[".github/workflows/pages.yml"]
  pageswf --> live["GitHub Pages"]
```

`tests/prose-prices.test.ts` fails the build if a teardown or this guide introduces a dollar or euro amount that is not already in the JSON. `tests/simulate.test.ts` locks the calculator paths, including the ones that must stay blank. `scripts/check-dist.mjs` checks that the built page points at files that exist.

## Sources and method

Research notes and the sourcing rules are in [methodology.md](methodology.md). Each company file in `data/pricing/` records the URL that was requested, the URL that actually responded, and the HTTP status.

- **Clay.** The pricing page and two docs on university.clay.com. Facts are the printed plan names, slider prices, allowances, rollover language, the top-up rule, and the trial. Analysis is the verdict and the three experiments. The simulator’s credits-per-record and actions-per-record are assumptions you set. Clay publishes a typical band for a fully enriched record. Choosing a point inside it is still an assumption.
- **Cursor.** Requested on cursor.com. The pricing URL redirected to grok.com, and the docs redirected to docs.grok.com. Facts are the prices and rules on those resolved pages. The teardown does not reconstruct an older Cursor menu from memory. Analysis is the verdict. Any dollar overage is an assumption, because the weekly pool’s dollar size is not on the page. The simulator will not compute it until you type both an assumed cost per run and an assumed pool size.
- **n8n.** Used because Perplexity’s pricing URLs returned HTTP 403. Facts come from n8n.io/pricing and three help-center articles. The monthly euro prices and the extra execution stops live in the page’s embedded catalog. The rendered cards show the annual monthly-equivalent for the default stop. Both are public, and the teardown says which is which. Analysis is whether that packaging is a good commercial design. The simulator does not invent a price for extra executions on an annual plan, because the help article says that path is not self-serve and does not list the price.

A verdict sentence is not a fact. An experiment is a proposal with a metric, not a result.

## Design decisions

- **One home for numbers.** Prices live in `data/pricing/*.json`. The calculator imports that JSON. It does not restate a price in a second constant that could drift.
- **Conflicts stay conflicts.** Two public sentences that disagree are both stored. The code does not average them.
- **Blank is an answer.** Enterprise prices, Cursor’s pool in dollars, Teams annual billing, and n8n’s annual execution add-on render as “not publicly listed” or “Custom.” A zero would look like a free plan.
- **Assumptions are a switch, not a default invoice.** Cursor overage stays off until you opt in. Clay’s illustrative top-up is shown beside the covering rung and is not the quoted price.
- **Static files only.** There is no server in production. Hash routes (`#/clay`) work on GitHub Pages without a rewrite rule. Vite’s `base` is `./`, so the built files also work from a project subpath.
- **Mermaid loads on the pages that need it.** The home page does not download the diagram library until you open a teardown or this guide.

## Limitations

- The snapshot date is 3 December 2026. A vendor can change a price the next day. The site will be wrong until someone re-fetches and updates `verified_date`. CI does not re-fetch the vendors.
- Cursor is documented as the pages that answered the cursor.com URLs that day. It is not a history of earlier Cursor plan names.
- Perplexity is absent because the fetch was blocked, not because it was judged uninteresting.
- The simulator spreads one monthly volume evenly across the team, and it puts every Cursor seat on the same tier. A real team is lumpy. Mixed seat tiers are a published option and are not modeled yet.
- Clay’s 30% top-up has no printed unit price. The band in the simulator is labeled as an interpretation.
- n8n’s comparison table says some overages are “Capped” and does not print the cap. The calculator does not invent one.
- Sales tax is excluded wherever the vendor said prices exclude tax, and it is not added where n8n said the execution pack is plus tax.
- This is an independent reading. The companies did not commission it, and the experiments have not been run.

## What I'd add next

- Re-read the three pricing pages on a schedule and keep a dated diff of the claims, so a change is visible instead of silently overwritten.
- Add a fourth company only when its pricing URL returns the page, under the same source rule.
- Let the simulator price a mixed Cursor roster, for example three Premium seats and one Super seat, using only the published per-seat prices. Still no invented pool.

## Glossary

**Aha moment.** The first time the product does the job the buyer came for. In these teardowns it is inferred from what the free tier and the trial allow, not from a vendor’s private analytics.

**Anchor tier.** The plan the pricing page visually pushes, often with a “Recommended” or “Most popular” mark. It is not always the cheapest plan that covers a given volume.

**Annual discount.** The difference between paying month to month and paying for a year. Quoted here only when the page prints both prices or prints a “save” label. Dividing an annual total by 12 is labeled as arithmetic.

**Action.** Clay’s name for one unit of platform work, such as an enrichment or an export. Actions expire. They cannot be bought as a top-up.

**Credit.** A prepaid unit. Clay’s data credits buy marketplace data. n8n’s assistant credits pay for the building assistant, not for a workflow run. Cursor’s prepaid credit pays for usage outside the included pool. They are not the same object.

**Data credit.** Clay’s wallet for buying data or model output from its marketplace. Distinct from an action.

**Enterprise gate.** The capability a company refuses to sell self-serve: single sign-on at a serious level, pooled usage, a warehouse connection, an invoice, an SLA. The public price is usually “contact sales.”

**Execution.** n8n’s billable unit: one workflow run from start to finish, however many steps are inside it.

**Fence.** A feature or limit that separates two plans. A real fence changes what the buyer can do. A decorative fence is a crumb used to justify a higher price.

**GTM.** Go-to-market. How the company finds buyers and turns that into revenue.

**Handoff.** The point where self-serve stops and a salesperson, or a support form, starts. Often an enterprise button, sometimes a usage ceiling.

**Overage.** What you pay, or cannot do, after the included allowance. A real overage has a rate. The word “Capped,” with no rate, is not a price.

**PLG.** Product-led growth. The product carries the buyer from signup to a paid plan, instead of a sales team doing that work up front.

**Pool.** An included allowance of usage. On the Cursor pages retrieved here, each paid seat has its own weekly pool. Seats do not share it. Enterprise is where the vendor says usage is pooled.

**Prepaid credit.** Money, or credit, already purchased, spent after the included allowance or on models the allowance does not cover. On these Cursor pages it expires 365 days after purchase.

**Rollover.** Whether unused allowance survives into the next period. Actions and n8n executions reset. Clay data credits can roll, with a cap. Cursor included usage does not roll.

**Seat.** A priced person, or a license assigned to a person. Clay and n8n publish unlimited users. Cursor’s team plans bill per active paid seat.

**Self-serve.** The buyer can start, upgrade, and pay with a card, without a sales conversation.

**Token rate.** On Cursor team and enterprise plans, an extra charge per million tokens on eligible third-party model requests, on top of the model’s own price. Individual plans do not pay it. The simulator does not apply it, because it does not ask for a token count.

**Top-up.** Buying more of a meter in the middle of a period without changing plans. Clay sells data-credit top-ups at a published 30% premium and does not sell action top-ups.

**Value metric.** The unit the price is tied to. Clay: actions plus data credits. Cursor: the seat, then usage. n8n: the workflow execution.
