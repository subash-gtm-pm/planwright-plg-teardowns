export type Cadence = "monthly" | "annual";

export type CursorTierId = "free" | "plus" | "premium" | "super" | "ultra";

export interface ClayAssumptions {
  /** Simulator choice. Clay publishes a typical band of 6–20, not a single rate. */
  creditsPerRecord: number;
  /** Simulator choice. Clay charges 1 action per enrichment and 1 per export, separately. */
  actionsPerRecord: number;
  /** When true, Launch is ineligible because CRM, HTTP API, and web intent are Growth fences. */
  requiresGrowthFeatures: boolean;
}

export interface CursorAssumptions {
  /** When false, overage is not computed. The weekly pool has no public dollar size. */
  illustrative: boolean;
  usdPerRun: number | null;
  plusWeeklyPoolUsd: number | null;
  /** Share of assumed run spend that stays on first-party models. */
  firstPartyShare: number;
  seatTier: "auto" | CursorTierId;
}

export interface N8nAssumptions {
  hosting: "cloud" | "self_hosted";
  /** Published 50% Startup offer. Eligibility is not something this portfolio can verify. */
  startupDiscount: boolean;
}

export interface SimInput {
  teamSize: number;
  monthlyRuns: number;
  cadence: Cadence;
  clay: ClayAssumptions;
  cursor: CursorAssumptions;
  n8n: N8nAssumptions;
}

export interface LineItem {
  label: string;
  detail: string;
  kind: "verified" | "calculated" | "assumption" | "unlisted";
}

export interface CompanyQuote {
  company: "Clay" | "Cursor" | "n8n";
  planName: string;
  cadence: Cadence;
  currency: "USD" | "EUR";
  /** Null when the public price is Custom or not listed. */
  monthlyCost: number | null;
  perSeat: number | null;
  overage: number | null;
  overageLabel: string;
  allowanceSummary: string;
  breakpoint: string;
  lines: LineItem[];
  blockedReason: string | null;
}

export interface SimSuccess {
  ok: true;
  clay: CompanyQuote;
  cursor: CompanyQuote;
  n8n: CompanyQuote;
}

export interface SimFailure {
  ok: false;
  errors: string[];
}

export type SimResult = SimSuccess | SimFailure;
