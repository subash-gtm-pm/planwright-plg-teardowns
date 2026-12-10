import clayJson from "../../data/pricing/clay.json";
import cursorJson from "../../data/pricing/cursor.json";
import n8nJson from "../../data/pricing/n8n.json";
import { clayLadder, mustNumber, type Rung } from "./claims";
import type {
  Cadence,
  CompanyQuote,
  CursorTierId,
  LineItem,
  SimInput,
  SimResult,
} from "./types";

/** Weekly pools are published as weekly. The simulator spreads them across 52/12 months. */
export const WEEKS_PER_MONTH = 52 / 12;

const TOPUP_PREMIUM = mustNumber(clayJson, "clay.topup_premium_percent").value / 100;
const CREDIT_FLOOR = mustNumber(clayJson, "clay.data_credit_starts_at_usd").value;

export function validate(input: SimInput): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(input.teamSize) || input.teamSize < 1) {
    errors.push("Team size has to be a whole number of at least 1.");
  }
  if (!Number.isFinite(input.monthlyRuns) || input.monthlyRuns < 0) {
    errors.push("Monthly runs have to be zero or a positive number.");
  }
  if (input.cadence !== "monthly" && input.cadence !== "annual") {
    errors.push("Billing has to be monthly or annual.");
  }
  if (!Number.isFinite(input.clay.creditsPerRecord) || input.clay.creditsPerRecord < 0) {
    errors.push("Clay credits per record have to be zero or positive.");
  }
  if (!Number.isFinite(input.clay.actionsPerRecord) || input.clay.actionsPerRecord < 0) {
    errors.push("Clay actions per record have to be zero or positive.");
  }
  if (input.cursor.firstPartyShare < 0 || input.cursor.firstPartyShare > 1) {
    errors.push("Cursor first-party share has to be between 0 and 1.");
  }
  if (input.cursor.illustrative) {
    if (input.cursor.usdPerRun === null || !Number.isFinite(input.cursor.usdPerRun) || input.cursor.usdPerRun < 0) {
      errors.push("Illustrative Cursor math needs an assumed dollar cost per run.");
    }
    if (
      input.cursor.plusWeeklyPoolUsd === null ||
      !Number.isFinite(input.cursor.plusWeeklyPoolUsd) ||
      input.cursor.plusWeeklyPoolUsd < 0
    ) {
      errors.push("Illustrative Cursor math needs an assumed dollar size for the Plus weekly pool.");
    }
  }
  return errors;
}

/** Smallest published rung whose allowance covers `need`. Null when every rung is short. */
function pickRung(rungs: Rung[], need: number): Rung | null {
  const sorted = [...rungs].sort((a, b) => a.allowance - b.allowance);
  return sorted.find((rung) => rung.allowance >= need) ?? null;
}

function nextRung(rungs: Rung[], need: number): Rung | null {
  const sorted = [...rungs].sort((a, b) => a.allowance - b.allowance);
  const index = sorted.findIndex((rung) => rung.allowance >= need);
  if (index < 0) return null;
  return sorted[index + 1] ?? null;
}

function previousRung(rungs: Rung[], chosen: Rung): Rung | null {
  const sorted = [...rungs].sort((a, b) => a.allowance - b.allowance);
  const index = sorted.findIndex((rung) => rung.id === chosen.id);
  return index > 0 ? sorted[index - 1] : null;
}

/**
 * Two readings of Clay's "30% premium," which the page does not attach to a unit price.
 * One uses the selected rung's implied price per credit. The other uses the published $0.05 floor.
 * Callers must label both as interpretation. Neither is a checkout price.
 */
export function illustrativeCreditTopUp(shortfall: number, rung: Rung): {
  atImpliedTier: number;
  atPublishedFloor: number;
} {
  const implied = rung.value / rung.allowance;
  return {
    atImpliedTier: shortfall * implied * (1 + TOPUP_PREMIUM),
    atPublishedFloor: shortfall * CREDIT_FLOOR * (1 + TOPUP_PREMIUM),
  };
}

function quoteClay(input: SimInput): CompanyQuote {
  const runs = input.monthlyRuns;
  const actionsNeed = runs * input.clay.actionsPerRecord;
  const creditsNeed = runs * input.clay.creditsPerRecord;
  const freeActions = mustNumber(clayJson, "clay.free.actions_per_month").value;
  const freeCredits = mustNumber(clayJson, "clay.free.data_credits_per_month").value;
  const tableCap = mustNumber(clayJson, "clay.free.table_row_cap").value;
  const cadence = input.cadence;
  const lines: LineItem[] = [
    {
      kind: "assumption",
      label: "Usage mix",
      detail: `${input.clay.creditsPerRecord} data credits and ${input.clay.actionsPerRecord} actions per record. Clay publishes a typical fully enriched record at 6–20 data credits. It does not publish a combined actions-per-record bundle.`,
    },
    {
      kind: "calculated",
      label: "Demand",
      detail: `${creditsNeed.toLocaleString("en-US")} data credits and ${actionsNeed.toLocaleString("en-US")} actions this month.`,
    },
  ];

  const freeFits = creditsNeed <= freeCredits && actionsNeed <= freeActions && !input.clay.requiresGrowthFeatures;
  if (freeFits) {
    if (runs > tableCap) {
      lines.push({
        kind: "verified",
        label: "Table cap",
        detail: `Free caps a table at ${tableCap} rows. Monthly volume above that is not a published monthly cap, but it cannot sit in one Free table.`,
      });
    }
    return {
      company: "Clay",
      planName: "Free",
      cadence,
      currency: "USD",
      monthlyCost: 0,
      perSeat: 0,
      overage: 0,
      overageLabel: "Inside the published Free meters. Actions do not roll over. Free has no credit top-up.",
      allowanceSummary: `${freeCredits} data credits and ${freeActions} actions per month.`,
      breakpoint: `Free stops covering this mix above ${freeCredits.toLocaleString("en-US")} credits or ${freeActions.toLocaleString("en-US")} actions in a month.`,
      lines,
      blockedReason: null,
    };
  }

  type Candidate = {
    name: "Launch" | "Growth";
    cost: number;
    action: Rung;
    credit: Rung;
    creditRungs: Rung[];
    actionRungs: Rung[];
  };
  const candidates: Candidate[] = [];
  const consider = (name: "Launch" | "Growth", actionKey: Parameters<typeof clayLadder>[0], creditKey: Parameters<typeof clayLadder>[0]) => {
    if (name === "Launch" && input.clay.requiresGrowthFeatures) return;
    const actionRungs = clayLadder(actionKey);
    const creditRungs = clayLadder(creditKey);
    const action = pickRung(actionRungs, actionsNeed);
    const credit = pickRung(creditRungs, creditsNeed);
    if (!action || !credit) return;
    candidates.push({
      name,
      cost: action.value + credit.value,
      action,
      credit,
      creditRungs,
      actionRungs,
    });
  };

  const suffix = cadence === "annual" ? "annual" : "monthly";
  consider("Launch", `launch_actions_${suffix}`, `launch_credits_${suffix}`);
  consider("Growth", `growth_actions_${suffix}`, `growth_credits_${suffix}`);

  if (candidates.length === 0) {
    return {
      company: "Clay",
      planName: "Enterprise",
      cadence,
      currency: "USD",
      monthlyCost: null,
      perSeat: null,
      overage: null,
      overageLabel: "Actions cannot be topped up, and the published self-serve credit sliders stop at 50,000. Past that, the public price is Custom.",
      allowanceSummary: "Self-serve sliders do not cover this volume.",
      breakpoint: "The highest published self-serve action stop is 200,000 per month and the highest credit stop is 50,000 per month.",
      lines,
      blockedReason: null,
    };
  }

  // Cheapest published pair that covers both meters. Feature fences are applied earlier, by skipping Launch.
  candidates.sort((a, b) => a.cost - b.cost);
  const best = candidates[0];
  const perSeat = best.cost / input.teamSize;
  const prior = previousRung(best.creditRungs, best.credit);
  const overage = 0;
  let overageLabel = "Published rungs cover the month, so this quote uses no top-up.";
  if (prior && creditsNeed > prior.allowance) {
    const shortfall = creditsNeed - prior.allowance;
    const band = illustrativeCreditTopUp(shortfall, prior);
    const alternative = prior.value + best.action.value + band.atImpliedTier;
    lines.push({
      kind: "assumption",
      label: "Illustrative top-up",
      detail: `Clay publishes a 30% top-up premium and a $0.05 credit floor, but not the checkout unit price. Staying on the ${prior.allowance.toLocaleString("en-US")}-credit rung and topping up ${shortfall.toLocaleString("en-US")} credits would be about $${band.atImpliedTier.toFixed(2)} at 1.3× that rung's implied rate, or $${band.atPublishedFloor.toFixed(2)} at 1.3× $0.05. Neither figure is a listed price.`,
    });
    if (alternative + 0.001 < best.cost) {
      overageLabel = `A smaller credit rung plus an illustrative 30% top-up prices near $${alternative.toFixed(2)}, against the covering rung at $${best.cost.toLocaleString("en-US")}. The quote itself uses the covering rung.`;
    }
  }
  const nextCredit = nextRung(best.creditRungs, creditsNeed);
  const nextAction = nextRung(best.actionRungs, actionsNeed);
  const bits = [
    nextCredit
      ? `Next credit rung is ${nextCredit.allowance.toLocaleString("en-US")} at $${nextCredit.value.toLocaleString("en-US")}/mo.`
      : "This is the top published credit rung.",
    nextAction
      ? `Next action rung is ${nextAction.allowance.toLocaleString("en-US")} at $${nextAction.value.toLocaleString("en-US")}/mo.`
      : "This is the top published action rung.",
  ];
  lines.push({
    kind: "verified",
    label: "Rungs used",
    detail: `${best.name} actions ${best.action.allowance.toLocaleString("en-US")} at $${best.action.value.toLocaleString("en-US")} plus data credits ${best.credit.allowance.toLocaleString("en-US")} at $${best.credit.value.toLocaleString("en-US")}.`,
  });
  lines.push({
    kind: "verified",
    label: "Seats",
    detail: "Clay lists unlimited seats on every plan, so team size changes the per-seat figure and not the bill.",
  });
  if (input.clay.requiresGrowthFeatures) {
    lines.push({
      kind: "verified",
      label: "Feature fence",
      detail: "CRM sync, HTTP API, and web intent are Growth fences on the public comparison table, so Launch is excluded.",
    });
  }

  return {
    company: "Clay",
    planName: best.name,
    cadence,
    currency: "USD",
    monthlyCost: best.cost,
    perSeat,
    overage,
    overageLabel,
    allowanceSummary: `${best.credit.allowance.toLocaleString("en-US")} data credits and ${best.action.allowance.toLocaleString("en-US")} actions.`,
    breakpoint: bits.join(" "),
    lines,
    blockedReason: null,
  };
}

interface CursorPlan {
  id: CursorTierId;
  name: string;
  monthly: { value: number };
  annual_total: { value: number } | null;
  usage_multiplier_vs_plus: { value: number } | null;
}

function cursorPlans(): CursorPlan[] {
  return cursorJson.plans as CursorPlan[];
}

/**
 * Individual annual prices are published as yearly totals, so the monthly figure is that total divided by 12.
 * Teams have no published annual price. Annual billing for a team keeps the monthly seat price and says so.
 */
function cursorSeatMonthly(plan: CursorPlan, cadence: Cadence, teams: boolean): { amount: number; note: string; kind: LineItem["kind"] } {
  if (teams) {
    return {
      amount: plan.monthly.value,
      note:
        cadence === "annual"
          ? "Teams annual price is not publicly listed. This column keeps the published monthly seat price."
          : "Teams seat price as published per user per month.",
      kind: cadence === "annual" ? "unlisted" : "verified",
    };
  }
  if (cadence === "monthly" || plan.annual_total === null) {
    return { amount: plan.monthly.value, note: "Published monthly price.", kind: "verified" };
  }
  return {
    amount: plan.annual_total.value / 12,
    note: `Published annual total $${plan.annual_total.value.toLocaleString("en-US")} divided by 12. That division is arithmetic, not a separate listed monthly price.`,
    kind: "calculated",
  };
}

function quoteCursor(input: SimInput): CompanyQuote {
  const teams = input.teamSize > 1;
  const legal = cursorPlans().filter((plan) => (teams ? plan.id !== "plus" && plan.id !== "free" : true));
  const lines: LineItem[] = [
    {
      kind: "verified",
      label: "What is priced",
      detail: teams
        ? "Teams are priced per active seat. Weekly pools are not shared across seats. Plus is not sold on Teams."
        : "Individual plans are Free, Plus, Premium, Super, and Ultra. Annual totals are published for the paid individual plans.",
    },
  ];

  if (!input.cursor.illustrative) {
    const entry = legal.find((plan) => plan.id === (teams ? "premium" : "plus")) ?? legal[0];
    const seat = cursorSeatMonthly(entry, input.cadence, teams);
    const monthly = seat.amount * (teams ? input.teamSize : 1);
    lines.push({
      kind: seat.kind,
      label: "Seat math",
      detail: seat.note,
    });
    lines.push({
      kind: "unlisted",
      label: "Overage left blank",
      detail:
        "The weekly pool's dollar size is not publicly listed, so runs cannot be turned into an overage without an assumption you supply.",
    });
    return {
      company: "Cursor",
      planName: teams ? `Teams ${entry.name}` : entry.name,
      cadence: input.cadence,
      currency: "USD",
      monthlyCost: monthly,
      perSeat: seat.amount,
      overage: null,
      overageLabel: "Not computed. Turn on illustrative usage to compare tiers. Those dollars are not Cursor prices.",
      allowanceSummary: "Included usage is a weekly pool sized as a multiple of Plus. The base dollar amount is not publicly listed.",
      breakpoint: "A usage breakpoint needs an assumed pool size and an assumed cost per run.",
      lines,
      blockedReason: null,
    };
  }

  const usdPerRun = input.cursor.usdPerRun ?? 0;
  const plusWeekly = input.cursor.plusWeeklyPoolUsd ?? 0;
  const runsPerSeat = input.monthlyRuns / input.teamSize;
  const usagePerSeat = runsPerSeat * usdPerRun;
  const firstParty = usagePerSeat * input.cursor.firstPartyShare;
  const thirdParty = usagePerSeat * (1 - input.cursor.firstPartyShare);

  const seats = teams ? input.teamSize : 1;
  const priced = legal
    .map((plan) => {
      const seat = cursorSeatMonthly(plan, input.cadence, teams);
      const multiplier = plan.usage_multiplier_vs_plus?.value;
      if (multiplier === undefined || multiplier === null) {
        return null;
      }
      const pool = plusWeekly * multiplier * WEEKS_PER_MONTH;
      const thirdPartyBlocked = thirdParty > 0 && plan.id === "plus";
      const overagePerSeat = thirdPartyBlocked ? null : Math.max(0, firstParty - pool) + thirdParty;
      const monthly = overagePerSeat === null ? null : (seat.amount + overagePerSeat) * seats;
      if (monthly === null || overagePerSeat === null) return null;
      return { plan, seat, pool, overagePerSeat, monthly };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  lines.push({
    kind: "unlisted",
    label: "Free omitted",
    detail: "Free included usage is published only as Limited, so it is left out of the illustrative ranking.",
  });

  if (priced.length === 0) {
    return {
      company: "Cursor",
      planName: "Unavailable",
      cadence: input.cadence,
      currency: "USD",
      monthlyCost: null,
      perSeat: null,
      overage: null,
      overageLabel: "Plus blocks third-party models, and no other seat can price this mix.",
      allowanceSummary: "Set the first-party share to 1, or pick Premium or above.",
      breakpoint: "No priced tier.",
      lines,
      blockedReason: "No tier can price this mix.",
    };
  }

  if (input.cursor.seatTier !== "auto") {
    const forced = priced.find((row) => row.plan.id === input.cursor.seatTier);
    if (!forced) {
      return {
        company: "Cursor",
        planName: input.cursor.seatTier,
        cadence: input.cadence,
        currency: "USD",
        monthlyCost: null,
        perSeat: null,
        overage: null,
        overageLabel: "That seat is not on the public menu for this team size, or third-party usage is blocked on it.",
        allowanceSummary: "Plus and Free do not include third-party models.",
        breakpoint: "Switch the seat tier or set first-party share to 1.",
        lines,
        blockedReason: "Selected tier cannot price this mix.",
      };
    }
    priced.sort((a, b) => (a.plan.id === forced.plan.id ? -1 : b.plan.id === forced.plan.id ? 1 : a.monthly - b.monthly));
  } else {
    priced.sort((a, b) => a.monthly - b.monthly);
  }

  const best = input.cursor.seatTier === "auto" ? priced[0] : priced.find((row) => row.plan.id === input.cursor.seatTier) ?? priced[0];
  const autoBest = [...priced].sort((a, b) => a.monthly - b.monthly)[0];
  lines.push({
    kind: "assumption",
    label: "Illustrative usage",
    detail: `$${usdPerRun} per run and a $${plusWeekly} Plus weekly pool are assumptions. ${WEEKS_PER_MONTH.toFixed(2)} weeks are used to spread a weekly pool across a month. Neither input is a published Cursor figure.`,
  });
  lines.push({
    kind: best.seat.kind,
    label: "Seat",
    detail: best.seat.note,
  });
  lines.push({
    kind: "calculated",
    label: "Pool and burn",
    detail: `About $${best.pool.toFixed(2)} of included first-party usage per seat this month under the assumption, against $${usagePerSeat.toFixed(2)} of assumed run spend per seat.`,
  });
  lines.push({
    kind: "verified",
    label: "Token rate not applied",
    detail: "Teams and Enterprise add $0.25 per million tokens on eligible third-party requests. This simulator does not ask for token counts, so that rate is not in the total.",
  });

  const crossover = describeCursorCrossover(priced, usdPerRun, input.cursor.firstPartyShare);
  return {
    company: "Cursor",
    planName: teams ? `Teams ${best.plan.name}` : best.plan.name,
    cadence: input.cadence,
    currency: "USD",
    monthlyCost: best.monthly,
    perSeat: best.monthly / (teams ? input.teamSize : 1),
    overage: best.overagePerSeat * (teams ? input.teamSize : 1),
    overageLabel:
      best.overagePerSeat === 0
        ? "Assumed first-party spend fits in the assumed pool. Third-party spend, if any, is still billed from prepaid credit."
        : "Overage here is assumed spend above the assumed pool, plus assumed third-party spend. It is not a Cursor invoice.",
    allowanceSummary: `${best.plan.name} is ${best.plan.usage_multiplier_vs_plus?.value ?? "an unlisted"}× Plus. Cheapest illustrative total is ${autoBest.plan.name}.`,
    breakpoint: crossover,
    lines,
    blockedReason: null,
  };
}

/**
 * Runs per seat where Super's higher seat beats Premium, while Super's assumed pool still covers that point.
 * Valid only in the region where Premium is already in overage and Super is not. The dollars are the caller's assumptions.
 */
function describeCursorCrossover(
  rows: Array<{ plan: CursorPlan; seat: { amount: number }; pool: number }>,
  usdPerRun: number,
  share: number,
): string {
  const premium = rows.find((row) => row.plan.id === "premium");
  const superTier = rows.find((row) => row.plan.id === "super");
  if (!premium || !superTier || usdPerRun <= 0 || share <= 0) {
    return "No Premium-to-Super crossover under this mix.";
  }
  const firstPartyUsd = usdPerRun * share;
  const seatGap = superTier.seat.amount - premium.seat.amount;
  const runsPerSeat = (seatGap + premium.pool) / firstPartyUsd;
  const superStillCovers = runsPerSeat * firstPartyUsd <= superTier.pool + 1e-6;
  if (!superStillCovers) {
    return "Under these assumptions Super is already in overage before it beats Premium. Compare the tier totals rather than a single breakpoint.";
  }
  return `With these assumptions, Super's higher seat starts to beat Premium near ${Math.ceil(runsPerSeat).toLocaleString("en-US")} first-party-equivalent runs per seat per month, while Super's own pool still covers that point. Change the assumptions and this point moves.`;
}

function n8nRungMonthly(rung: Rung & { annual_total?: number }, cadence: Cadence): number {
  if (cadence === "monthly") return rung.value;
  if (typeof rung.annual_total !== "number") throw new Error(`Missing annual total on ${rung.id}`);
  return rung.annual_total / 12;
}

function quoteN8n(input: SimInput): CompanyQuote {
  const pro = n8nJson.plans.find((plan) => plan.id === "pro");
  const starter = n8nJson.plans.find((plan) => plan.id === "starter");
  const business = n8nJson.plans.find((plan) => plan.id === "business");
  if (!pro || !starter || !business) throw new Error("n8n plans missing");
  const cloudRungs = [...(starter.rungs as Rung[]), ...(pro.rungs as Rung[])].sort((a, b) => a.allowance - b.allowance);
  const businessRungs = [...(business.rungs as Rung[])].sort((a, b) => a.allowance - b.allowance);
  const extraPerThousand = mustNumber(n8nJson, "n8n.pro2_extra_per_thousand_eur").value;
  const cap = mustNumber(n8nJson, "n8n.pro2_self_serve_cap").value;
  const lines: LineItem[] = [
    {
      kind: "verified",
      label: "Meter",
      detail: "One run in this simulator is one workflow execution. n8n does not charge per step or per user. Assistant credits are a separate meter and are not burned by executions.",
    },
  ];

  const useBusiness = input.n8n.hosting === "self_hosted";
  if (!useBusiness) {
    const covered = cloudRungs.find((rung) => rung.allowance >= input.monthlyRuns);
    if (covered) {
      const monthly = n8nRungMonthly(covered, input.cadence);
      const perSeat = monthly / input.teamSize;
      const next = cloudRungs.find((rung) => rung.allowance > covered.allowance);
      lines.push({
        kind: input.cadence === "annual" ? "calculated" : "verified",
        label: "Price basis",
        detail:
          input.cadence === "annual"
            ? "Annual figure is the catalog annual total divided by 12. The rendered cards show that quotient for the default stops, with Business rounded to €667."
            : "Monthly euro price is from the pricing page catalog. The rendered cards emphasize the annual monthly-equivalent.",
      });
      return {
        company: "n8n",
        planName: covered.allowance <= 2500 ? "Starter" : covered.allowance <= 10000 ? "Pro-1" : "Pro-2",
        cadence: input.cadence,
        currency: "EUR",
        monthlyCost: monthly,
        perSeat,
        overage: 0,
        overageLabel: "Inside a published execution stop. Starter and Pro overage euros are not publicly listed; the table only says Capped.",
        allowanceSummary: `${covered.allowance.toLocaleString("en-US")} executions per month.`,
        breakpoint: next
          ? `This stop ends at ${covered.allowance.toLocaleString("en-US")} executions. The next published cloud stop is ${next.allowance.toLocaleString("en-US")}.`
          : "Above 50,000, monthly Pro-2 can add executions. Annual Pro-2 cannot do that in self-serve.",
        lines,
        blockedReason: null,
      };
    }
    if (input.monthlyRuns <= cap && input.cadence === "monthly") {
      const base = cloudRungs.find((rung) => rung.allowance === 50000);
      if (!base) throw new Error("Pro-2 rung missing");
      // The help article prices each extra 1,000 executions. A partial thousand still costs one pack.
      const thousands = Math.ceil((input.monthlyRuns - 50000) / 1000);
      const extra = thousands * extraPerThousand;
      const monthly = base.value + extra;
      lines.push({
        kind: "verified",
        label: "Extra executions",
        detail: `Pro-2 monthly adds €${extraPerThousand} per 1,000 extra executions, plus sales tax. This quote uses ${thousands.toLocaleString("en-US")} thousands above 50,000 and does not add tax.`,
      });
      return {
        company: "n8n",
        planName: "Pro-2 plus extra executions",
        cadence: input.cadence,
        currency: "EUR",
        monthlyCost: monthly,
        perSeat: monthly / input.teamSize,
        overage: extra,
        overageLabel: "Published Pro-2 monthly add-on. Sales tax is extra and not calculated.",
        allowanceSummary: `${input.monthlyRuns.toLocaleString("en-US")} executions, up to the ${cap.toLocaleString("en-US")} self-serve ceiling.`,
        breakpoint: `Self-serve stops at ${cap.toLocaleString("en-US")} executions per month. Above that, Enterprise is custom.`,
        lines,
        blockedReason: null,
      };
    }
    if (input.monthlyRuns <= cap && input.cadence === "annual") {
      return {
        company: "n8n",
        planName: "Pro-2 annual",
        cadence: input.cadence,
        currency: "EUR",
        monthlyCost: null,
        perSeat: null,
        overage: null,
        overageLabel: "Annual Pro-2 cannot add executions above 50,000 in self-serve. The extra price is not publicly listed.",
        allowanceSummary: "50,000 executions included. Extra annual executions require support.",
        breakpoint: "Switch the quote to monthly to use the published €2 per 1,000 rate, or treat Enterprise as custom.",
        lines,
        blockedReason: null,
      };
    }
    return {
      company: "n8n",
      planName: "Enterprise",
      cadence: input.cadence,
      currency: "EUR",
      monthlyCost: null,
      perSeat: null,
      overage: null,
      overageLabel: "Above 500,000 executions per month, n8n points to Enterprise. The price is Custom.",
      allowanceSummary: "Custom workflow executions.",
      breakpoint: "No public rung above 500,000.",
      lines,
      blockedReason: null,
    };
  }

  const covered = businessRungs.find((rung) => rung.allowance >= input.monthlyRuns);
  if (!covered || input.monthlyRuns > cap) {
    return {
      company: "n8n",
      planName: "Enterprise",
      cadence: input.cadence,
      currency: "EUR",
      monthlyCost: null,
      perSeat: null,
      overage: null,
      overageLabel: "The published Business catalog stops at 500,000 executions. Above that the price is Custom.",
      allowanceSummary: "Custom workflow executions.",
      breakpoint: "Enterprise is the public next step.",
      lines,
      blockedReason: null,
    };
  }
  let monthly = n8nRungMonthly(covered, input.cadence);
  if (input.n8n.startupDiscount) {
    monthly = monthly * 0.5;
    lines.push({
      kind: "verified",
      label: "Startup offer",
      detail: "The pricing page offers 50% off Business for companies under 20 employees who qualify. This switch applies that rate. Qualification is not verified here.",
    });
  }
  lines.push({
    kind: "verified",
    label: "Hosting",
    detail: "Business is self-hosted only. The pricing FAQ says it is not yet on n8n Cloud.",
  });
  const next = businessRungs.find((rung) => rung.allowance > covered.allowance);
  return {
    company: "n8n",
    planName: input.n8n.startupDiscount ? "Business startup" : "Business",
    cadence: input.cadence,
    currency: "EUR",
    monthlyCost: monthly,
    perSeat: monthly / input.teamSize,
    overage: 0,
    overageLabel: "Business prices are catalog stops, not a per-execution overage.",
    allowanceSummary: `${covered.allowance.toLocaleString("en-US")} executions per month on the self-hosted catalog.`,
    breakpoint: next
      ? `Next Business stop is ${next.allowance.toLocaleString("en-US")} executions.`
      : "This is the top published Business stop.",
    lines,
    blockedReason: null,
  };
}

export function simulate(input: SimInput): SimResult {
  const errors = validate(input);
  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    clay: quoteClay(input),
    cursor: quoteCursor(input),
    n8n: quoteN8n(input),
  };
}

export const defaultInput: SimInput = {
  teamSize: 6,
  monthlyRuns: 800,
  cadence: "monthly",
  clay: {
    creditsPerRecord: 10,
    actionsPerRecord: 2,
    requiresGrowthFeatures: false,
  },
  cursor: {
    illustrative: false,
    usdPerRun: null,
    plusWeeklyPoolUsd: null,
    firstPartyShare: 1,
    seatTier: "auto",
  },
  n8n: {
    hosting: "cloud",
    startupDiscount: false,
  },
};
