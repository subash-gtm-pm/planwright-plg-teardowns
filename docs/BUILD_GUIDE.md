# Build guide

This is the path from an empty folder to the site, written so you can repeat the research and the build. Commands were run on 3 December 2026.

## 1. Decide the three architectures before opening a pricing page

The brief asked for three AI companies whose pricing a GTM engineer would actually argue about, and it named Clay, Cursor, and Perplexity, with n8n as the fallback if Perplexity blocked fetches.

- Clay is a credit and action system with unlimited seats.
- Cursor is a seat plus usage, which is the contrast.
- Perplexity would have been a consumer subscription with a credit wallet. It did not load.

That choice is the whole point of the comparison. Three copies of “here is a Pro plan” would not show a revenue architecture.

## 2. Fetch the pages and keep the bytes

From a shell:

```bash
curl -fsSL -A "Mozilla/5.0" -o /tmp/clay-pricing.html -w "%{http_code} %{url_effective}\n" https://www.clay.com/pricing
curl -fsSL -A "Mozilla/5.0" -o /tmp/clay-plans.html -w "%{http_code} %{url_effective}\n" https://university.clay.com/docs/plans-and-billing
curl -fsSL -A "Mozilla/5.0" -o /tmp/clay-credits.html -w "%{http_code} %{url_effective}\n" https://university.clay.com/docs/actions-data-credits

curl -fsSL -A "Mozilla/5.0" -o /tmp/cursor-pricing.html -w "%{http_code} %{url_effective}\n" https://cursor.com/pricing
curl -fsSL -A "Mozilla/5.0" -o /tmp/cursor-help.html -w "%{http_code} %{url_effective}\n" https://cursor.com/help/account-and-billing/pricing
curl -fsSL -A "Mozilla/5.0" -o /tmp/cursor-models.html -w "%{http_code} %{url_effective}\n" https://cursor.com/docs/models-and-pricing
curl -fsSL -A "Mozilla/5.0" -o /tmp/cursor-teams.html -w "%{http_code} %{url_effective}\n" https://cursor.com/docs/account/teams/pricing
curl -fsSL -A "Mozilla/5.0" -o /tmp/cursor-limits.html -w "%{http_code} %{url_effective}\n" https://cursor.com/help/models-and-usage/usage-limits

curl -fsSL -A "Mozilla/5.0" -o /tmp/pplx.html -w "%{http_code} %{url_effective}\n" https://www.perplexity.ai/hub/pricing

curl -fsSL -A "Mozilla/5.0" -o /tmp/n8n-pricing.html -w "%{http_code} %{url_effective}\n" https://n8n.io/pricing/
curl -fsSL -A "Mozilla/5.0" -o /tmp/n8n-exec.html -w "%{http_code} %{url_effective}\n" https://support.n8n.io/article/can-i-add-more-executions
curl -fsSL -A "Mozilla/5.0" -o /tmp/n8n-credits.html -w "%{http_code} %{url_effective}\n" https://support.n8n.io/article/fewer-assistant-credits-october-2026
```

What those commands showed on 3 December 2026:

- Clay returned 200 on `www.clay.com`.
- Every `cursor.com` pricing URL returned 200 **after redirect** to `grok.com` or `docs.grok.com`. The product on those pages is Grok Build, sold as part of The X Subscription. The portfolio records the redirect instead of quoting an older Cursor price from memory.
- Perplexity returned **403**. That is the condition in the brief for switching the third company to n8n.
- n8n returned 200. The visible cards show annual prices only. The monthly euro amounts and the extra Business execution stops are in the page’s embedded catalog. Both are cited, and the teardown says which is which.

Read the HTML as text. Do not type a price you remember. When the card says $167 and the FAQ says $185, keep both and show the slider lines that add up to each.

## 3. Put every number in JSON before writing a sentence

`data/pricing/clay.json`, `cursor.json`, and `n8n.json` are the only place a price lives. A claim looks like this:

```json
{
  "id": "clay.launch.faq_starting_monthly_usd",
  "value": 185,
  "unit": "USD per month",
  "source_url": "https://www.clay.com/pricing",
  "verified_date": "2026-12-03",
  "source_note": "FAQ: Launch (starting at $185/mo)."
}
```

If you cannot fill `source_url` and `verified_date`, the number does not go in. Enterprise stays a statement: `Custom (contact sales)`.

The test in `tests/pricing-schema.test.ts` walks the JSON and fails the build when a numeric claim has no source. `tests/prose-prices.test.ts` fails when a teardown uses a `$` or `€` amount that is not in the JSON. Write the JSON first. The prose gets easier, not harder.

## 4. Write the calculator against the JSON

`src/lib/simulate.ts` imports the JSON. It does not restate prices. Clay adds an action rung to a credit rung. n8n picks the smallest execution stop that covers the volume, and uses the €2 pack only where the support article allows it. Cursor multiplies the seat price and leaves overage null until the form supplies an assumed pool and an assumed cost per run.

`tests/simulate.test.ts` locks the cases that are easy to get wrong: the Clay bundles that add up to the $185 FAQ line and the $167 card, 800 records on Launch, Growth when the feature fence is on, n8n’s €24 monthly Starter and the €20 annual equivalent, 60,000 executions as the €145 Pro-2 rung plus the €2 pack, and a six-seat Cursor team at the $30 Premium seat with no invented overage.

## 5. Build the site as a static bundle

The site is Vite and TypeScript. There is no server. `src/main.ts` renders the comparison, the three markdown teardowns, the source list, and the simulator. Diagrams on the landing page are SVG. Diagrams inside the teardowns are Mermaid, rendered in the browser from the fenced blocks.

```bash
npm ci
npm test
npm run lint
npm run build
npm run check:dist
```

`npm run check:dist` confirms `dist/index.html` exists and that its script and stylesheet references point at files in `dist`.

## 6. Serve it

```bash
make demo
```

That reruns the tests, rebuilds, and serves `http://127.0.0.1:4731`. Docker does the same inside a container:

```bash
docker build -t planwright .
docker run --rm -p 4731:4731 planwright
```

## 7. Publish

`.github/workflows/ci.yml` runs lint, tests, and the build on every push. `.github/workflows/pages.yml` deploys `dist` to GitHub Pages when `main` updates. In the repository settings, set Pages to “GitHub Actions” once. The workflow’s `github-pages` environment will show the URL.

The Vite `base` is `./`, so the built files also open from a subpath.

## 8. When a vendor changes a price

Fetch the page again. Change the claim. Change `verified_date` to the new day. Update the sentence in the teardown if it quoted the old number. Run `npm test`. Add a line to `CHANGELOG.md`. Do not leave “verified 3 December 2026” on a number you re-fetched later.
