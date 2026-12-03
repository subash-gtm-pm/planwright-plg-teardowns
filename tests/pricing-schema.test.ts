import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isRecord, walkNodes } from "../src/lib/claims";

const ROOT = join(import.meta.dirname, "..");
const DATA = join(ROOT, "data", "pricing");
const VERIFIED = "2026-12-03";
const NUMERIC_KEYS = ["value", "allowance", "annual_total", "amount", "price"] as const;

const ALLOWED_SOURCES = new Set([
  "https://www.clay.com/pricing",
  "https://university.clay.com/docs/plans-and-billing",
  "https://university.clay.com/docs/actions-data-credits",
  "https://cursor.com/pricing",
  "https://grok.com/pricing",
  "https://cursor.com/help/account-and-billing/pricing",
  "https://docs.grok.com/build/agents-window/help/account-and-billing/pricing",
  "https://cursor.com/docs/models-and-pricing",
  "https://docs.grok.com/build/agents-window/models-and-pricing",
  "https://cursor.com/docs/account/teams/pricing",
  "https://docs.grok.com/build/agents-window/account/teams/pricing",
  "https://cursor.com/help/models-and-usage/usage-limits",
  "https://docs.grok.com/build/agents-window/help/models-and-usage/usage-limits",
  "https://n8n.io/pricing/",
  "https://support.n8n.io/article/can-i-add-more-executions",
  "https://support.n8n.io/article/fewer-assistant-credits-october-2026",
  "https://support.n8n.io/article/how-to-modify-your-custom-plan-execution-limits-yermygbc2tk96rqg24r4ajdp",
]);

function loadFiles(): Array<{ name: string; data: Record<string, unknown> }> {
  return readdirSync(DATA)
    .filter((name) => name.endsWith(".json"))
    .map((name) => ({
      name,
      data: JSON.parse(readFileSync(join(DATA, name), "utf8")) as Record<string, unknown>,
    }));
}

describe("pricing files", () => {
  const files = loadFiles();

  it("covers Clay, Cursor, and n8n, and not a blocked Perplexity price", () => {
    const slugs = files.map((file) => file.data.slug).sort();
    expect(slugs).toEqual(["clay", "cursor", "n8n"]);
    const n8n = files.find((file) => file.data.slug === "n8n");
    expect(String(n8n?.data.third_company_note)).toContain("HTTP 403");
    const sourced = JSON.stringify({
      clay: (files.find((file) => file.data.slug === "clay")?.data.retrievals),
      cursor: files.find((file) => file.data.slug === "cursor")?.data.retrievals,
      n8n: n8n?.data.retrievals,
    });
    expect(sourced).not.toContain("perplexity.ai");
  });

  it("attaches a source URL and the verification date to every numeric claim", () => {
    for (const file of files) {
      walkNodes(file.data, (node) => {
        const numeric = NUMERIC_KEYS.some((key) => typeof node[key] === "number");
        if (!numeric) return;
        expect(typeof node.source_url, `${file.name} ${String(node.id)} source`).toBe("string");
        expect(String(node.source_url).startsWith("https://"), `${file.name} ${String(node.id)}`).toBe(true);
        expect(ALLOWED_SOURCES.has(String(node.source_url)), `${node.source_url}`).toBe(true);
        expect(node.verified_date, `${file.name} ${String(node.id)}`).toBe(VERIFIED);
        expect(typeof node.id, `${file.name} numeric node`).toBe("string");
      });
    }
  });

  it("dates every statement and retrieval on 2026-12-03", () => {
    for (const file of files) {
      expect(file.data.verified_date).toBe(VERIFIED);
      const statements = file.data.statements;
      expect(Array.isArray(statements)).toBe(true);
      for (const statement of statements as unknown[]) {
        expect(isRecord(statement)).toBe(true);
        if (!isRecord(statement)) continue;
        expect(String(statement.source_url).startsWith("https://")).toBe(true);
        expect(statement.verified_date).toBe(VERIFIED);
        expect(ALLOWED_SOURCES.has(String(statement.source_url))).toBe(true);
      }
      const retrievals = file.data.retrievals;
      expect(Array.isArray(retrievals)).toBe(true);
      for (const retrieval of retrievals as unknown[]) {
        if (!isRecord(retrieval)) continue;
        expect(retrieval.retrieved_on).toBe(VERIFIED);
        expect(String(retrieval.effective_url).startsWith("https://")).toBe(true);
      }
    }
  });

  it("keeps enterprise prices custom instead of inventing a number", () => {
    const clay = files.find((file) => file.data.slug === "clay");
    const cursor = files.find((file) => file.data.slug === "cursor");
    const n8n = files.find((file) => file.data.slug === "n8n");
    const clayEnterprise = (clay?.data.statements as Array<{ id: string; display?: string }>).find(
      (item) => item.id === "clay.enterprise.price",
    );
    const cursorEnterprise = (cursor?.data.statements as Array<{ id: string; display?: string }>).find(
      (item) => item.id === "cursor.enterprise_price",
    );
    const n8nEnterprise = (n8n?.data.statements as Array<{ id: string; display?: string }>).find(
      (item) => item.id === "n8n.enterprise_price",
    );
    expect(clayEnterprise?.display).toBe("Custom (contact sales)");
    expect(cursorEnterprise?.display).toBe("Custom (contact sales)");
    expect(n8nEnterprise?.display).toBe("Custom (contact sales)");
  });
});
