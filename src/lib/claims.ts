import clay from "../../data/pricing/clay.json";
import cursor from "../../data/pricing/cursor.json";
import n8n from "../../data/pricing/n8n.json";

export const pricingFiles = { clay, cursor, n8n } as const;

export interface SourcedNumber {
  id: string;
  value: number;
  allowance?: number;
  annual_total?: number;
  unit?: string;
  source_url: string;
  verified_date: string;
  source_note?: string;
}

const NUMERIC_KEYS = ["value", "allowance", "annual_total", "amount", "price"] as const;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function walkNodes(node: unknown, visit: (node: Record<string, unknown>) => void): void {
  if (Array.isArray(node)) {
    node.forEach((child) => walkNodes(child, visit));
    return;
  }
  if (!isRecord(node)) return;
  visit(node);
  Object.values(node).forEach((child) => walkNodes(child, visit));
}

export function sourcedNumbers(root: unknown): SourcedNumber[] {
  const found: SourcedNumber[] = [];
  walkNodes(root, (node) => {
    const hasNumber = NUMERIC_KEYS.some((key) => typeof node[key] === "number");
    if (!hasNumber || typeof node.id !== "string") return;
    found.push(node as unknown as SourcedNumber);
  });
  return found;
}

/** Look up one sourced number by id. Throws if the JSON and the caller have drifted apart. */
export function mustNumber(root: unknown, id: string): SourcedNumber {
  const hit = sourcedNumbers(root).find((item) => item.id === id);
  if (!hit) throw new Error(`Missing sourced number: ${id}`);
  return hit;
}

export interface Rung {
  id: string;
  allowance: number;
  value: number;
  annual_total?: number;
  unit: string;
  source_url: string;
  verified_date: string;
  source_note: string;
}

export function clayLadder(name: keyof typeof clay.ladders): Rung[] {
  return clay.ladders[name] as Rung[];
}
