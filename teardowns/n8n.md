# n8n: you can build forever, and you pay when it runs

## Context

n8n is a workflow automation product. A team builds a workflow, a chain of steps, and n8n runs it when a schedule or an event fires. The commercial motion on the cloud plans is product-led: the trial does not ask for a card. A seat would be a priced person. n8n does not charge for seats or for steps. Its value metric, the unit on the bill, is an execution: one finished run of a workflow, however many steps are inside it.

Perplexity was the preferred third company for this portfolio. On 3 December 2026, curl to its pricing URLs returned HTTP 403, so those pages are not a source. n8n replaced it because its meter is neither Clay’s data wallet nor Cursor’s seat. The pricing page is [n8n.io/pricing](https://n8n.io/pricing/).

<aside class="takeaways">
<h2>Key takeaways</h2>
<ul>
<li>Unlimited users and unlimited steps. You pay when a workflow runs to completion.</li>
<li>The cards, with annual billing selected, print Starter at €20/mo for 2,500 executions, Pro at €50/mo for 10,000, and Business at €667/mo for 40,000. Business is self-hosted only. The monthly catalog prices are €24, €60, €145, and €800. The toggle says save 17%.</li>
<li>There is no cloud stop between 10,000 and 50,000 executions. Monthly Pro-2 can add executions at €2 per 1,000, up to 500,000. Annual Pro-2 cannot buy that pack self-serve, and the price of those extra annual executions is not published.</li>
<li>Assistant credits are a second meter, for the building assistant. Running a workflow does not spend them. Enterprise execution volume is Custom.</li>
</ul>
</aside>

```mermaid
flowchart LR
  build[Unlimited build] --> run[One execution]
  run --> reset[Resets on the 1st]
  reset --> rung[Next cloud rung]
  rung --> extra["Plus €2 per 1,000"]
  extra --> sales[Enterprise handoff]
  assistant[Assistant credits] -.-> run
```

## 1. Pricing page and packaging

The rendered cards show annual prices and a toggle labeled “Save 17%.”

| Plan | What the card prints | Executions on that card | Hosting |
| --- | --- | --- | --- |
| Starter | €20/mo, billed annually | 2,500 | n8n Cloud |
| Pro | €50/mo, billed annually | 10,000 | n8n Cloud |
| Business | €667/mo, billed annually | 40,000 | Self-hosted only |
| Enterprise | Contact sales | Custom | Cloud or self-hosted |

The monthly euro prices are in the page’s embedded catalog, not in the card HTML. Starter is €24 a month or €240 a year. Pro at 10,000 executions is €60 or €600. Pro at 50,000, which the support docs call Pro-2, is €145 or €1,450. Business at 40,000 is €800 or €8,000. Dividing those annual totals by twelve reproduces the Starter and Pro cards at €20 and €50. The same division on Business is a repeating amount, and the card rounds it to €667. The catalog is “ten months for the price of twelve.” The toggle says 17%. Both are public. They are not the same sentence.

There is no cloud rung between 10,000 and 50,000 executions. A team at 12,000 runs either stops or buys 50,000. That gap is the packaging decision. Pro-2 monthly can then keep going, in preset stops, up to 500,000, at an extra €2 per 1,000 executions plus sales tax. The [support article](https://support.n8n.io/article/can-i-add-more-executions), updated 27 August 2026, is the source for that rate. It also says the same pack is not self-serve on Pro-2 annual. Annual buyers who outgrow 50,000 email support. The price of those extra annual executions is not publicly listed. Annual is supposed to be the easier commercial relationship. Here it is the one that cannot expand without a human.

Business is a different product shape. The FAQ says it is not yet on n8n Cloud. The card says self-hosted only. The catalog continues past 40,000: 50,000 at €985 a month, then 75,000, 100,000, 150,000, 200,000, 300,000, 400,000, and 500,000 at €5,245 a month. Those stops are in the page source. They are not the default card. A startup plan offers 50% off Business for companies under 20 employees who qualify. Qualification is not a price.

Enterprise executions are Custom. The embedded catalog stores a sentinel price of -1. That is not a customer-facing number, and this portfolio does not treat it as one.

Fences, from the cards and the comparison table:

- Starter: 1 shared project, 5 concurrent executions, 5-minute max duration, forum support.
- Pro: 3 shared projects, “up to 50” concurrent on the card and “20 / 50” in the table, 40-minute duration, admin roles, workflow history, insights.
- Business: 6 shared projects, SSO and LDAP, environments, queue mode, Git. SSO is not held for Enterprise.
- Enterprise: unlimited projects, 200+ concurrent executions, external secret store, log streaming, extended retention, dedicated support with an SLA. The comparison table says overage is “Capped” on Starter and Pro and “Custom” on Enterprise. It does not print the cap in euros.

Community Edition is “a standard, self-hosted version” on GitHub. The pricing page does not list a price for it.

## 2. Credit and usage system

There are two meters, and only one of them is the price of automation.

**Executions.** A run from start to finish is one execution, however many nodes it contains. The allowance is monthly, and it is the same monthly number on annual billing. There is no yearly pool. Usage resets on the 1st of the calendar month, not on the billing anniversary. Raising the limit does not reset what you already used. A customer who subscribes on the 20th gets a short first meter. That is predictable for n8n and surprising for the buyer. The docs do not describe rollover of unused executions. They describe a reset.

Above 50,000, the only published self-serve overage is the Pro-2 monthly pack: €2 per 1,000, up to 500,000, plus tax. Starter and Pro-1 do not get that pack. Their public path is an upgrade. Above 500,000, the article points at Enterprise.

**Assistant credits.** These are for the builder assistant, not for the workflow. The pricing FAQ says running a workflow does not use them, unused credits do not roll over, and you can buy more. On 1 October 2026 the credit was redefined as 1 cent, so 100 credits equal $1, and the allowances dropped because each credit was worth more. From that date: Starter 1,600, Pro-1 4,000, Pro-2 9,600. The Pro card says “up to 9,600.” Trials include 800 Assistant credits. The pricing FAQ also mentions 100 extra AI credits on the trial; the October article does not repeat that 100. Business does not have a number in that table. Enterprise assistant credits are listed as N/A, with preview on request. Self-hosted assistant use can be bring-your-own-key, with no credit limit.

The bill-shock risks are specific. A calendar reset that ignores the invoice date. A dead zone from 10,001 to 50,000 where the next euro is a plan change, not a pack. An annual plan that cannot buy the pack the monthly plan can. And a second credit, denominated in dollars, sitting next to a plan denominated in euros, with a name that sounds like the thing the invoice is for.

The margin protection is the execution itself. n8n does not pay the “every step is an operation” tax, and it does not give the buyer a seat to argue about. Heavy workflows are the same price as short ones, which is the point of the page, and it is also how a few customers can be structurally expensive if their runs are long. The concurrency and duration caps (5 minutes on Starter, 40 on Pro) are the quiet fences around that risk.

## 3. PLG onboarding

The Cloud trial does not ask for a card. Starter and Pro repeat “No credit card required.” The FAQ says the trial includes Pro-level features, 1,000 executions, 5 concurrent executions, a 180-second timeout, one team project, and 800 Assistant credits. Admin roles, the public API, and a few collaboration controls are excluded. That is a serious trial: enough to feel a workflow, not enough to run a company on.

The Business trial is different. Fourteen days, full Business features, and a card is required. The cloud product and the self-hosted product do not share an onboarding. That matches the hosting split, and it means the PLG motion is Cloud. Business is a sales-assisted or at least card-qualified motion even before Enterprise.

Time-to-value is “the first workflow that runs.” The page even coaches the estimate: count schedule ticks, webhook events, or chatbot turns. The aha is a finished execution, which is also the first billable unit. Upgrade triggers are the walls: 1,000 on the trial, 2,500 on Starter, 10,000 on Pro-1, 50,000 on Pro-2 unless you are monthly and willing to buy thousands, 500,000 and then a form. The sales handoff for volume is that form. The sales handoff for governance is Enterprise’s SLA, log streaming, and secret store. SSO, notably, already happened at Business. n8n did not hold identity hostage. It held operations and support.

## 4. Revenue architect verdict

What works is the sentence. Unlimited users and unlimited steps make the product easy to spread inside a team, which is the PLG motion, and the execution meter keeps a free builder from becoming a free production system. The €2 pack on monthly Pro-2 is a real, readable overage, which is rarer than it should be. Putting SSO on Business rather than Enterprise is a grown-up fence: security basics are not a hostage feature. The assistant credit being worth a published cent, and explicitly not consumed by runs, is the right separation once a buyer understands it.

Money left on the table:

The 10,000-to-50,000 gap forces a jump from €60 to €145 on the monthly catalog, at the moment a small team becomes a real one. Some of those teams will churn instead of jump. Annual customers, the ones who already committed, are the ones who cannot self-serve the pack. The cards hide the monthly price that the catalog already computed, so the 17% claim does the work the arithmetic should do. Assistant credits and executions will get confused in every renewal conversation until the invoice draws a hard line between them. Business at €800 a month for 40,000 executions is a different budget from Cloud Pro-2 at €145 for 50,000. That can be correct, because self-hosted plus SSO is a different product. It should be framed that way, not as “the next tier.”

Three experiments:

1. **Insert a cloud stop at 20,000 executions, priced between the €60 and €145 monthly rungs.** The test price is the experiment. Do not pretend a number that is not on the page today. Measure conversion of workspaces that hit 10,000, and net revenue versus the forced jump to Pro-2. Guardrail: the new rung has to clear the gross margin of the 10,000 plan at the usage you actually see, not at an even spread of the allowance.
2. **Let annual Pro-2 buy the same €2 per 1,000 pack, prorated, in the billing page.** Today the annual plan is worse at the moment of expansion. Measure annual mix and the volume of “please add executions” tickets. If annual attach falls because people wait to see usage, you will see it in the monthly-to-annual ratio. That is the point of measuring.
3. **On the trial and on Starter, show “days left in this calendar meter” and, at 80% of the allowance, the price of the next published stop already filled in.** The reset date is the 1st, which most buyers will not intuit. Measure paid conversion before the hard stop, and the share of workspaces that go silent in the seven days after they hit the cap.

The simulator quotes the catalog and the €2 pack. It does not invent the annual add-on, and it does not treat a workflow run as an Assistant credit.
