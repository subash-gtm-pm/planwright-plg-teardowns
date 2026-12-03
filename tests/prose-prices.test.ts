import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sourcedNumbers, walkNodes } from "../src/lib/claims";
import clay from "../data/pricing/clay.json";
import cursor from "../data/pricing/cursor.json";
import n8n from "../data/pricing/n8n.json";

const values = new Set<number>();
for (const file of [clay, cursor, n8n]) {
  for (const claim of sourcedNumbers(file)) {
    if (typeof claim.value === "number") values.add(claim.value);
    if (typeof claim.allowance === "number") values.add(claim.allowance);
    if (typeof claim.annual_total === "number") values.add(claim.annual_total);
  }
  walkNodes(file, (node) => {
    for (const key of ["value", "allowance", "annual_total"] as const) {
      if (typeof node[key] === "number") values.add(node[key]);
    }
  });
}

function hasValue(amount: number): boolean {
  for (const value of values) {
    if (Math.abs(value - amount) < 1e-9) return true;
  }
  return false;
}

describe("public prose", () => {
  it("only uses dollar and euro amounts that exist in the pricing files", () => {
    const root = join(import.meta.dirname, "..");
    const files = [
      join(root, "README.md"),
      ...readdirSync(join(root, "docs"))
        .filter((name) => name.endsWith(".md"))
        .map((name) => join(root, "docs", name)),
      ...readdirSync(join(root, "teardowns"))
        .filter((name) => name.endsWith(".md"))
        .map((name) => join(root, "teardowns", name)),
      join(root, "src", "main.ts"),
    ];
    const missing: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const pattern = /[$€]\s?[\d,]+(?:\.\d+)?/g;
      for (const match of text.matchAll(pattern)) {
        const amount = Number(match[0].replace(/[$€,\s]/g, ""));
        if (!hasValue(amount)) missing.push(`${file}: ${match[0]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
