import { describe, expect, it } from "vitest";
import clay from "../data/pricing/clay.json";
import { mustNumber } from "../src/lib/claims";
import { defaultInput, simulate } from "../src/lib/simulate";

describe("Clay published bundles", () => {
  it("reconciles card headlines with the action plus credit sliders", () => {
    const launchMonthlyActions = clay.ladders.launch_actions_monthly[0].value;
    const launchMonthlyCredits = clay.ladders.launch_credits_monthly[0].value;
    const launchAnnualActions = clay.ladders.launch_actions_annual[0].value;
    const launchAnnualCredits = clay.ladders.launch_credits_annual[0].value;
    const growthMonthlyActions = clay.ladders.growth_actions_monthly[0].value;
    const growthMonthlyCredits = clay.ladders.growth_credits_monthly[0].value;
    const growthAnnualActions = clay.ladders.growth_actions_annual[0].value;
    const growthAnnualCredits = clay.ladders.growth_credits_annual[0].value;
    expect(launchMonthlyActions + launchMonthlyCredits).toBe(mustNumber(clay, "clay.launch.faq_starting_monthly_usd").value);
    expect(launchAnnualActions + launchAnnualCredits).toBe(
      mustNumber(clay, "clay.launch.card_headline_annual_usd_per_month").value,
    );
    expect(growthMonthlyActions + growthMonthlyCredits).toBe(mustNumber(clay, "clay.growth.faq_starting_monthly_usd").value);
    expect(growthAnnualActions + growthAnnualCredits).toBe(
      mustNumber(clay, "clay.growth.card_headline_annual_usd_per_month").value,
    );
  });
});

describe("simulator", () => {
  it("rejects a zero team", () => {
    const result = simulate({ ...defaultInput, teamSize: 0 });
    expect(result.ok).toBe(false);
  });

  it("prices 800 Clay records on Launch from published rungs", () => {
    const result = simulate(defaultInput);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.clay.planName).toBe("Launch");
    expect(result.clay.monthlyCost).toBe(520);
    expect(result.clay.perSeat).toBeCloseTo(520 / 6);
    expect(result.clay.currency).toBe("USD");
  });

  it("uses annual slider prices without inventing a discount", () => {
    const result = simulate({ ...defaultInput, cadence: "annual" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.clay.monthlyCost).toBe(54 + 414);
  });

  it("keeps Growth when the feature fence is on", () => {
    const result = simulate({
      ...defaultInput,
      clay: { ...defaultInput.clay, requiresGrowthFeatures: true },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.clay.planName).toBe("Growth");
    expect(result.clay.monthlyCost).toBe(205 + 460);
  });

  it("sends Clay volume past the self-serve sliders to a custom price", () => {
    const result = simulate({
      ...defaultInput,
      monthlyRuns: 6000,
      clay: { creditsPerRecord: 10, actionsPerRecord: 1, requiresGrowthFeatures: false },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.clay.planName).toBe("Enterprise");
    expect(result.clay.monthlyCost).toBeNull();
  });

  it("quotes n8n Starter, Pro-2 extras, and a blocked annual extra", () => {
    const starter = simulate(defaultInput);
    expect(starter.ok).toBe(true);
    if (!starter.ok) return;
    expect(starter.n8n.planName).toBe("Starter");
    expect(starter.n8n.monthlyCost).toBe(24);
    expect(starter.n8n.perSeat).toBeCloseTo(4);

    const annual = simulate({ ...defaultInput, cadence: "annual" });
    expect(annual.ok).toBe(true);
    if (!annual.ok) return;
    expect(annual.n8n.monthlyCost).toBe(20);

    const extra = simulate({ ...defaultInput, monthlyRuns: 60000 });
    expect(extra.ok).toBe(true);
    if (!extra.ok) return;
    expect(extra.n8n.planName).toBe("Pro-2 plus extra executions");
    expect(extra.n8n.monthlyCost).toBe(165);
    expect(extra.n8n.overage).toBe(20);

    const annualExtra = simulate({ ...defaultInput, monthlyRuns: 60000, cadence: "annual" });
    expect(annualExtra.ok).toBe(true);
    if (!annualExtra.ok) return;
    expect(annualExtra.n8n.monthlyCost).toBeNull();
  });

  it("leaves Cursor overage blank until assumptions are supplied", () => {
    const result = simulate(defaultInput);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.cursor.planName).toBe("Teams Premium");
    expect(result.cursor.monthlyCost).toBe(180);
    expect(result.cursor.overage).toBeNull();
  });

  it("ranks Cursor tiers only after illustrative assumptions", () => {
    const result = simulate({
      ...defaultInput,
      teamSize: 1,
      monthlyRuns: 10000,
      cursor: {
        illustrative: true,
        usdPerRun: 0.1,
        plusWeeklyPoolUsd: 20,
        firstPartyShare: 1,
        seatTier: "auto",
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.cursor.planName).toBe("Super");
    expect(result.cursor.monthlyCost).toBe(100);
    expect(result.cursor.overage).toBe(0);
    expect(result.cursor.lines.some((line) => line.kind === "assumption")).toBe(true);
  });

  it("does not invent a Teams annual discount", () => {
    const result = simulate({ ...defaultInput, cadence: "annual" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.cursor.monthlyCost).toBe(180);
    expect(result.cursor.lines.some((line) => line.detail.includes("not publicly listed"))).toBe(true);
  });
});
