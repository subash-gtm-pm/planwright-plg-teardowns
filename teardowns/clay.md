# Clay: two meters, one argument with itself

## Context

Clay is a go-to-market (GTM) data product: a team uses it to find people and companies and fill in the facts a seller needs. Its motion is product-led growth (PLG), which means a buyer can start in the product before they talk to sales. A seat, here, means a priced person. Clay does not sell seats. Its value metric, the unit the bill is tied to, is a pair: an action (one piece of platform work, such as an enrichment or an export) and a data credit (the wallet that buys data from Clay’s marketplace). That split is why the page is interesting. The pricing page also argues with itself about what the starter bundle costs.

The page was retrieved on 3 December 2026 from [clay.com/pricing](https://www.clay.com/pricing), with the rules cross-checked against Clay’s plans and credits docs.

<aside class="takeaways">
<h2>Key takeaways</h2>
<ul>
<li>Unlimited users on every plan. The bill moves with actions and data credits, not headcount.</li>
<li>The Launch card prints $167/mo on annual billing. The FAQ on the same page says Launch starts at $185/mo. The Growth card prints $446/mo. The FAQ says $495/mo. The sliders add up to both pairs. The page never labels the sum.</li>
<li>Actions expire and cannot be topped up. Data credits can roll, with a cap, and Launch and Growth can buy more at a 30% premium. The page does not print the unit that 30% applies to.</li>
<li>Enterprise is Custom. Phone-number enrichment is held back from the free plan and from the trial, which is the paid trigger.</li>
</ul>
</aside>

```mermaid
flowchart LR
  record[Record] --> action[One action]
  record --> credit[Data credits]
  action --> reset[Actions expire]
  credit --> wallet[Credits roll]
  wallet --> choice[Top-up or next rung]
  reset --> rung[Higher action tier]
  choice --> enterprise[Enterprise]
  rung --> enterprise
```

## 1. Pricing page and packaging

The value metric is a pair. Actions “measure platform usage: enrichment and GTM execution.” Data credits “buy data and AI from vendors in Clay’s marketplace.” That split matches the cost structure. Orchestration is mostly Clay’s own compute. A phone number or a firmographic field is someone else’s COGS (the direct cost of the data), passed through a marketplace of what the page calls 150+ providers in one place and 200+ in the navigation. A single seat price would hide that. Clay refused the seat price. The comparison table lists unlimited tables and users on Free, Launch, Growth, and Enterprise.

The page still fails the test a revenue architect cares about: can a buyer see the price.

With the annual toggle on, the Launch card prints **$167/mo** and the Growth card prints **$446/mo**, with Growth marked Recommended. The FAQ on the same page says Launch starts at **$185/mo** and Growth starts at **$495/mo**. The sliders underneath explain the gap, but only if you add them up yourself:

| Bundle | Actions | Data credits | Sum |
| --- | --- | --- | --- |
| Launch monthly | 15,000 at $60 | 2,500 at $125 | $185 |
| Launch annual | 15,000-equivalent at $54 | 2,500-equivalent at $113 | $167 |
| Growth monthly | 40,000 at $205 | 6,000 at $290 | $495 |
| Growth annual | 40,000-equivalent at $185 | 6,000-equivalent at $261 | $446 |

The toggle says “Save 10%.” The starter bundles land at about that, not exactly on it, and the component rungs are not a flat 10% off. Annual prices on the sliders are already monthly equivalents of a yearly commit. Launch’s annual action stops run $54, $135, $180, $261, and $486. The monthly action stops are $60, $150, $200, $290, and $540.

There is a second, smaller fight on the Launch card. Next to the slider that starts at 2.5K credits for $125, the card also prints “3K data credits/mo.” The FAQ and the [plans and billing doc](https://university.clay.com/docs/plans-and-billing) both say 2,500. This portfolio treats 3,000 as a conflicting label, not as a tier. The calculator uses 2,500.

Feature fences are real, not decorative.

- Free includes waterfalls, Claygent, bring-your-own keys, and unlimited seats, and caps a table at 200 rows. Workflows are “100 runs/workflow only.” CLI and API search is 100 results per 30 days.
- Launch adds phone enrichment, audiences, job-change and news signals, and email. The docs put the table cap at 50,000 rows. CLI search jumps to 1 million results per 30 days.
- Growth is where the system of record shows up: CRM sync, HTTP API, webhooks, web intent, ad audiences, priority support. The same credit prices largely repeat. At 6,000, 10,000, 20,000, and 50,000 credits a month, Launch and Growth charge the same monthly credit price ($290, $460, $880, $2,125). You are not paying Growth for cheaper data. You are paying for the action floor, which starts at 40,000 actions for $205 instead of Launch’s $60 entry, and for the fences.
- One annual exception: 120,000 credits a year is $414/mo on Launch and $413/mo on Growth. A dollar. Not a strategy.
- Enterprise is Custom, with an annual commitment in the FAQ. The fences are SSO, SCIM, IP allowlists, RBAC, credit budgets, warehouse sync, bulk enrichment above 50,000 records, a 15-minute source sync against a 1-day sync on the self-serve plans, and a dedicated growth strategist. The button is “Get a demo.”

The FAQ says Enterprise includes 200,000+ actions and 100,000+ data credits. The plans doc says 100,000+ actions and 100,000+ credits. Both are on public pages from the same day. The floor is in conflict. The price is not listed.

## 2. Credit and usage system

Actions are capacity, not currency. The [actions and data credits doc](https://university.clay.com/docs/actions-data-credits) says each enrichment or export is 1 action, actions do not roll, and they cannot be bought as a top-up. The FAQ says each plan is sized so 90% of customers never hit the action limit, and that actions start at less than $0.01. There is no exact action rate card. “Less than one cent” is a ceiling, not a price.

Data credits behave like a wallet.

- They start at $0.05 and get cheaper as the rung rises. The 50,000-credit monthly stop is $2,125. Dividing that published price by the published allowance is a lower unit rate than the $0.05 floor. The quotient is arithmetic, not a second price Clay prints, so it is not stored as a fact.
- Monthly plans can bank unused credits up to 2× the monthly allowance. A 10,000-credit plan can hold 20,000. The comparison table compresses this into “Up to 1 month’s credits,” which is the same rule read as rollover rather than as a balance cap.
- Annual plans, in the docs, can roll 15% of annual data credits on a same-or-higher renewal. The pricing FAQ assigns a 15% prior-year rollover to Enterprise. The comparison table prints both phrases on the Launch and Growth cell. The rule exists. Which plan it binds is not clean.
- Launch and Growth can “buy more at a 30% premium.” The page does not say 30% of what. The $0.05 floor and the rung’s own implied rate are both plausible bases. The simulator shows both as interpretations and does not treat either as a checkout price.
- A miss is free. If an enrichment returns no result, Clay charges neither credits nor actions. That is the right rule for a waterfall. It keeps a buyer from paying for empty providers.
- Bring-your-own keys skip data credits and still consume an action. The marketplace is optional. The orchestration meter is not.

AI is a second split inside the credit. Most models are a fixed credit price. Token-heavy models are variable, marked with a tilde, and Clay says it charges tokens at cost with no markup. It also says 75% of those runs finish under the estimate. The failure mode is the other 25%, plus a buyer who treats the tilde as a cap. It is an estimate. The bill is actual tokens.

The predictable part of Clay is the rung. The margin-protecting part is the action that expires and cannot be topped up, and the 30% premium that makes topping up worse than committing to the next credit stop. The bill-shock part is the unpublished top-up unit price and the variable AI estimate.

## 3. PLG onboarding

Free is a real product, not a demo cage: unlimited seats, waterfalls, Claygent, your own keys. The wallet is the cage. One hundred data credits and 500 actions a month, and 200 rows in a table. The docs say a fully enriched record typically costs 6–20 credits. At the top of that band, 100 credits is five records. At the bottom, it is sixteen. The aha of a waterfall can happen. The aha of a list cannot.

The trial is 14 days and, in the docs, 1,000 data credits, with webhooks, CRM, sequencer, and HTTP API turned on. Phone enrichment is held back until a paid plan, including during the trial. That is a deliberate upgrade trigger. The thing a sales team came to buy is behind Launch. Whether Free or the trial requires a card is not stated on the pages retrieved. This teardown does not guess.

Self-serve runs through Launch and Growth, including a 14-day trial button on the paid cards. The docs describe an upgrade credit for unused actions and credits, applied to the invoice rather than refunded to the card, and the balances reset to the new plan. That is a clean expansion motion. Enterprise is the sales handoff: demo, annual commit, growth strategist, security review. The product-led motion ends where the warehouse and the SSO begin.

## 4. Revenue architect verdict

What works is the meter design. Unlimited seats let a GTM team adopt without a procurement fight over headcount. Separating actions from credits lets “bring your own key” be a coherent discount instead of a loophole. Not charging for an empty waterfall result is how you get people to stack providers. Growth’s credit prices matching Launch’s is honest: the upsell is capability, not a quieter data tax.

Money is left on the table in the communication, and a bit in the offer.

The anchor cannot anchor while the card, the FAQ, and the slider describe three prices for one bundle. A champion inside a company cannot forward a link that answers “what does it cost?” A 30% top-up with no unit price forces finance to open a ticket before they expand. Free’s 100-credit wallet may exhaust before the list-building aha, which loses the account rather than upgrading it. The annual toggle’s “10%” is weaker than the two-months-free norm, and it is not even a clean 10% on every rung.

Three experiments, if hired:

1. **Print the bundle equation on the card.** Replace “$167/mo” with “15,000 actions at $54 + 2,500 credits at $113 = $167, billed annually.” Keep the sliders. Measure trial-start to paid checkout, and the count of support tickets that mention price. The control is the current card.
2. **At 70% of the credit wallet, offer the next published rung next to a priced top-up.** Show the unit rate of both. The 30% premium only works as a fence if the buyer can see it. Measure the share of expansion that commits to a rung versus a top-up, and 60-day net revenue of those workspaces. Guardrail: do not raise the premium until the unit price has been public for a full billing cycle.
3. **Give the trial 25 phone enrichments, not zero.** Phone is the job-to-be-done for a lot of the Launch buyers, and it is currently dark until they pay. Cap it hard so the data COGS stays bounded. Measure first phone-enriched row, and trial-to-Launch conversion. Kill the test if cost per activated trial exceeds the gross margin on the $185 starter bundle.

None of those experiments claim a result. They claim a measurement.
