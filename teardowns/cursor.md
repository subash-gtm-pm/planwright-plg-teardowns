# Cursor: a seat, a private pool, and a balance everyone shares

## Context

Cursor is an AI coding product. On 3 December 2026 its public pricing URL did not stay on cursor.com. [cursor.com/pricing](https://cursor.com/pricing) returned HTTP 200 after redirecting to [grok.com/pricing](https://grok.com/pricing), and the help docs redirected to docs.grok.com. Those pages call the coding product Grok Build and sell it inside The X Subscription, one plan that also covers Grok and X. This teardown uses that resolved price list. It does not reconstruct an older menu from memory.

A seat is a priced person. A pool is the included allowance of model usage. Here the pool is weekly, private to that seat, and its size in dollars is not published. Only multipliers of the Plus plan are. Prepaid credit is money you add for usage the pool does not cover. That combination, a seat plus a hidden allowance plus a shared balance, is the packaging problem.

<aside class="takeaways">
<h2>Key takeaways</h2>
<ul>
<li>Individual prices on the resolved page: Plus $8/mo, Premium $30/mo, Super $100/mo, Ultra $200/mo. Annual totals are $80, $300, $1,000, and $2,000. Teams use the same $30, $100, and $200 seat prices. A Teams annual price is not published, so this portfolio does not invent one.</li>
<li>Included usage is a weekly pool that does not roll over. Third-party models are outside it and, from Premium up, bill from prepaid credit. Prepaid credit expires 365 days after purchase.</li>
<li>Teams seats do not share their weekly pools. Enterprise is where the docs say usage is pooled, and the price is Custom.</li>
<li>Plus at $8 does not include the coding features Premium adds. The jump is a feature fence, not a gentle usage step. A fence is a limit that separates two plans.</li>
</ul>
</aside>

```mermaid
flowchart LR
  seat[Paid seat] --> pool[Weekly pool]
  seat --> prepaid[Prepaid credit]
  pool --> reset[Weekly reset]
  prepaid --> third[Third-party models]
  prepaid --> over[Use past the pool]
  reset --> keep[Pool stays per seat]
  keep --> ent[Pooled usage]
```

## 1. Pricing page and packaging

The personal menu, as printed on grok.com/pricing and restated in the [pricing help doc](https://docs.grok.com/build/agents-window/help/account-and-billing/pricing):

| Plan | Monthly | Annual total | Included usage vs Plus | Third-party models |
| --- | --- | --- | --- | --- |
| Free | $0 | Not stated as a yearly charge | Limited | Not available |
| Plus | $8 | $80 | Base | Not available |
| Premium | $30 | $300 | 4× | API list price, from prepaid credit |
| Super | $100 | $1,000 | 15× | API list price, from prepaid credit |
| Ultra | $200 | $2,000 | 50× | API list price, from prepaid credit |

Annual totals are ten months of the monthly price: $80, $300, $1,000, $2,000. The page does not call that “17% off.” It just lists both numbers. Prices exclude tax. Cancel at least 24 hours before renewal.

The anchor on the personal page is Super, marked “Most popular,” at $100. The dev-tool product actually starts at Premium. Plus is a consumer bundle: Grok chat, the Grok API, and X benefits, with Grok Build’s own models at fixed settings. The help doc says Plus does not include Auto, Cloud Agents, Automations, Bugbot, Origin, third-party models, or your own API keys. Premium adds those, at 4× the usage. The jump from $8 to $30 is a feature cliff, not a gentle usage step. That is a packaging choice. It also means willingness-to-pay for the editor is mixed with willingness-to-pay for the social product on the same invoice.

Teams, from the [team pricing doc](https://docs.grok.com/build/agents-window/account/teams/pricing), reuse the same three paid prices: Premium $30, Super $100, Ultra $200 per user per month. Plus is not sold to teams. A Free seat is $0 and draws on the person’s own plan, or a small free allowance if they have none. Seats can be mixed. Billing is per active paid seat, with mid-cycle adds prorated and downgrades at the period’s end.

An annual price for Teams seats is not in the help doc. The annual figures are stated for the individual plans. This portfolio does not apply the individual “ten months” discount to a team. The simulator keeps the monthly seat price and says so.

Enterprise is Custom. The personal page offers custom rate limits, dedicated infrastructure, SSO, compliance, and volume pricing. The help doc adds pooled usage, SCIM, audit logs, and invoice billing. Contact sales.

Legacy plans still exist for people who subscribed before The X Subscription. They are not sold to new customers. Pro is $20, Pro+ is $60, legacy Ultra is $200, Teams Standard is $40, Teams Premium is $120 with 5× the Standard allowance. India Start is ₹649 a month, tax inclusive. Two billing systems in production is a revenue-operations tax: one weekly pool and prepaid credit, one pair of monthly pools and on-demand arrears. On legacy request-based plans, Max Mode is the API rate plus 20%. Current plans do not include Max Mode.

## 2. Credit and usage system

Every paid plan includes one weekly pool for first-party models: Grok 4.7, Grok 4.6, Grok 4.5, and Composer 2.5. The pool is shared across Grok Build and the Grok apps for that person. It refreshes weekly. Unused included usage does not roll over. The [usage and limits doc](https://docs.grok.com/build/agents-window/help/models-and-usage/usage-limits) is explicit.

What the pool is worth in dollars is not publicly listed. The pages say Limited, Base, 4×, 15×, and 50×. Teams adds that Super is 3.75× the Premium pool and Ultra is 12.5× Premium, which is the same math as 15/4 and 50/4. A hiring manager cannot forecast a team’s overage from the pricing page. That is the central fact of this teardown.

Third-party models are outside the pool. On Premium and above they bill at API list price from the first request, paid from prepaid credit. Plus and Free cannot use them. On Teams and Enterprise, eligible third-party requests also pay a **Grok Build Token Rate of $0.25 per million tokens**, including cached tokens, including when you bring your own key. Individual plans do not pay that rate. Models whose cache-read price is strictly below $0.10 per million tokens, on every tier, are exempt.

The rate card for overage on first-party models is public even though the included pool is not. Composer 2.5 is $0.5 per million input tokens, $0.2 cache read, and $2.5 output. Grok 4.7 is $2 input, $0.5 cache read, and $6 output. Those rates apply past the weekly pool. They are not a translation of “4× Plus” into a dollar allowance.

Prepaid credit is the shock absorber and the shock. You buy it, or auto-top-up buys it. It does not reset with the week. It expires 365 days after purchase. A monthly additional-usage limit can stop spend even while credit remains. On Teams the shared object is this balance, not the weekly pool. Seats do not share pools, and usage does not transfer.

The router is where a careful admin gets surprised. Cost mode bills as a first-party request and draws the pool no matter which model serves it. Balance and Intelligence, on Teams and Enterprise with the router on, bill at the routed model’s list price. A third-party route also takes the token rate unless the model is exempt. Individual plans only have Cost mode. A team that thinks “Auto” means “included” can drain the prepaid balance on a route they did not name.

Legacy on-demand bills in arrears. The new system bills from money you already parked. That is better for the vendor’s cash and worse for a buyer who does not watch the balance. The weekly reset is the good half: one heavy day does not eat the month. The private pool is the expensive half: the quiet seat cannot subsidize the heavy seat until you buy Enterprise.

## 3. PLG onboarding

Free exists. The pricing page says limited AI usage, limited chat, limited agent requests, and “Try Grok for free.” It does not publish the request cap. Plan changes for the new subscription happen at grok.com/dashboard/billing. Upgrades apply immediately. Downgrades apply at the end of the period. That is a normal self-serve ladder, with one structural oddity: the $8 plan and the $30 plan are different products wearing one brand.

The upgrade triggers that are actually specified:

- You want third-party models, cloud agents, or Bugbot. That is Plus to Premium, a feature gate.
- The weekly pool runs out. You wait, you buy credit, or you move up a multiplier.
- You need SSO enforcement, a team marketplace, and an admin looking at everyone’s spend. That is Teams, at the same seat price as the matching individual plan. The admin product is not separately priced. SSO on Teams is included. SCIM, audit logs, and a pooled pool are the enterprise gate.
- You need the heavy seats to draw on the quiet seats’ allowance. The docs say that directly: Enterprise pools usage; Teams does not.

The self-serve-to-sales handoff is “Contact sales,” not a usage cliff with a published number. Because the pool’s dollar size is private, a champion cannot build the spreadsheet that would justify the jump. Sales has to supply the number the website withholds. That can be a strategy. It is also how deals stall in security review with no forecast attached.

## 4. Revenue architect verdict

What works is the weekly reset, the refusal to downgrade quality when the pool ends, and the clean split between included first-party usage and pass-through third-party price. Active-seat billing, with a free seat for someone who should not consume the team pool, is a mature PLG control. The 365-day credit expiry keeps prepaid balances from becoming a permanent liability. Putting Composer and Grok rates on the docs page means a finance partner can at least price the overage, if not the allowance.

Money left on the table, or left in the dark:

The unpublished pool size is the expensive kind of opacity. It protects margin and blocks a self-serve expansion motion that needs a forecast. Teams pays the same seat price as an individual and does not get pooling, so the collaboration product is either underpriced relative to the admin work it creates, or pooling is being held hostage for Enterprise when many 8-seat teams would pay a premium to share. Plus at $8 next to Premium at $30 teaches the market that the editor is a feature of a consumer bundle. The router’s Balance and Intelligence modes can spend the prepaid balance without a named model. Legacy and current plans side by side will generate billing tickets for as long as both exist.

Three experiments:

1. **Publish the weekly pool in dollars of first-party usage, or in a request equivalent at a named model.** Put it on the pricing page next to 4×, 15×, and 50×. Measure time-to-first-quote for teams of 10 or more, and the share of those quotes that reach a commercial stage. Guardrail: if free-to-Plus conversion drops because the number looks small, the copy is wrong before the allowance is.
2. **Offer a self-serve shared pool on Teams, capped at a seat count, priced above the sum of the private pools.** Enterprise keeps SCIM, invoice terms, and the uncapped version. Measure attach rate and overage revenue against control teams who keep private pools. This tests whether pooling is a real enterprise fence or a feature being withheld from the motion that would pay for it.
3. **Before a Balance or Intelligence route hits a third-party model, show the estimated prepaid charge and the token rate, and require a one-time admin acknowledgement.** Measure surprise-bill tickets and the rate at which teams turn on a spend cap. Do not change the rate. Change whether anyone sees it before the request.

The simulator on this site will not invent the pool. Turn illustrative usage on only if you want to see the shape of a crossover. Those dollars are yours, not Cursor’s.
