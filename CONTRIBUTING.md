# Contributing

Planwright is a source-locked portfolio. The rule that matters more than style is this: a number in `data/pricing` or in the teardowns has to be on a public page, with the URL and the date `2026-12-03` or a later retrieval date you actually performed.

## Setup

```bash
npm ci
npm test
npm run dev
```

The dev server listens on port 4731.

## Changing a price

1. Fetch the page again. Record the HTTP status and the final URL after redirects.
2. Edit the claim in `data/pricing/*.json`. Set `verified_date` to the day you fetched it.
3. If two public pages disagree, keep both claims and set `"status": "conflict"`. Do not average them.
4. If the page says Custom, or does not state the figure, use a statement with `display` of `Custom (contact sales)` or `Not publicly listed`. Do not invent the number.
5. Run `npm test`. The schema test rejects a numeric claim without `source_url` and `verified_date`. The prose test rejects a `$` or `€` amount in the teardowns that is not in the JSON.

## Changing the calculator

Calculator code lives in `src/lib/simulate.ts`. Assumptions (credits per record, dollars per Cursor run, the Plus pool size) stay in the input, never in the pricing JSON. Label them in the UI. Add a unit test for the path you changed.

## Pull requests

Use the pull request template. Run `npm test`, `npm run lint`, and `npm run build` before asking for review.
