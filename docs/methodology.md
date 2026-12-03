# Methodology

Planwright is a teardown kit for a revenue architect. The standard is narrow: a figure is either on a public page, or it is labeled as not on a public page, or it is labeled as a simulator assumption. There is no fourth category.

## What was in scope

Three companies with different meters:

1. **Clay**, because it prices a platform action and a data credit separately, with unlimited seats.
2. **Cursor**, because it prices a seat plus usage. On 3 December 2026 the public Cursor pricing URL redirected to the Grok Build price list inside The X Subscription. The teardown uses that resolved page and says so.
3. **n8n**, because Perplexity was preferred and its pricing URLs returned HTTP 403 to `curl`. n8n prices the workflow execution and gives seats away.

## Retrieval

Date: **2026-12-03**.

Method: `curl -fsSL` with a browser user agent, plus a reader fetch where the HTML was too noisy to quote. The effective URL after redirects is the `source_url` stored on each claim. The URL that was requested is stored on the file’s `retrievals` array, which matters for Cursor because `cursor.com` redirected to `grok.com` and `docs.grok.com`.

Pages used:

- https://www.clay.com/pricing
- https://university.clay.com/docs/plans-and-billing
- https://university.clay.com/docs/actions-data-credits
- https://cursor.com/pricing → https://grok.com/pricing
- https://cursor.com/help/account-and-billing/pricing → docs.grok.com
- https://cursor.com/docs/models-and-pricing → docs.grok.com
- https://cursor.com/docs/account/teams/pricing → docs.grok.com
- https://cursor.com/help/models-and-usage/usage-limits → docs.grok.com
- https://n8n.io/pricing/
- https://support.n8n.io/article/can-i-add-more-executions
- https://support.n8n.io/article/fewer-assistant-credits-october-2026
- https://support.n8n.io/article/how-to-modify-your-custom-plan-execution-limits-yermygbc2tk96rqg24r4ajdp

Perplexity attempts, all HTTP 403, none used as a source of a number:

- https://www.perplexity.ai/hub/pricing
- https://www.perplexity.ai/pro
- the Perplexity help-center articles on enterprise pricing and credits

## Rubric for each teardown

Each company file answers the same four questions.

1. **Packaging.** What is the value metric? What does the card anchor? Which fences are real (SSO, warehouse, pooling, hosting) and which are crumbs? What does annual billing actually change? Is the overage a price or a word like “Capped”?
2. **Credit system.** What burns, what resets, what rolls, and what a finance partner cannot forecast. Where the vendor protects margin, and where a buyer gets a surprise bill.
3. **PLG funnel.** What is free, what the trial withholds, what makes someone pay, and where self-serve ends and a human starts.
4. **Verdict.** What a revenue architect would keep, where money is left on the table, and three experiments with a metric. Experiments are proposals. They are not results.

## Rules for numbers

- Every numeric field named `value`, `allowance`, or `annual_total` sits on an object with `source_url` (https) and `verified_date`.
- `verified_date` for this release is `2026-12-03`.
- Two public statements that disagree are both stored, with `status: "conflict"`. Clay’s Launch card label of 3,000 credits versus the 2,500 slider is the example. The calculator uses 2,500 because the slider, the FAQ, and the docs agree, and the teardown says why.
- “Custom”, “Contact sales”, and a missing Teams annual price are statements, not zeroes.
- n8n’s embedded page catalog is treated as public because it shipped inside the HTML of https://n8n.io/pricing/. The teardown distinguishes catalog prices from the three numbers painted on the cards.
- Arithmetic that is not printed by the vendor (a unit rate, an annual total divided by 12, a weekly pool spread across 52/12 months) is labeled calculated. It is not given a new “verified price” id unless the page itself prints it.
- Simulator inputs such as “10 credits per record” or “$0.10 per Cursor run” are assumptions. The 6–20 credit band is Clay’s published typical range. The point inside the band is the user’s.

## What the calculator is allowed to do

- Add published Clay action and credit rungs.
- Divide a published n8n annual total by 12.
- Add n8n’s published €2 per 1,000 Pro-2 monthly executions, without sales tax.
- Multiply a published Cursor seat price by team size.
- Apply n8n’s published 50% Startup offer only when the switch is on, and say that eligibility was not checked.
- Refuse a Cursor overage until the user types a pool size and a cost per run.
- Refuse an annual n8n add-on above 50,000 executions, because that price is not public.
- Return a null price for Enterprise.

## What would falsify a claim

A later fetch of the same URL that prints a different number. Update the claim, change `verified_date`, and write the change in `CHANGELOG.md`. Do not silently overwrite history inside a sentence that still says 3 December 2026.
