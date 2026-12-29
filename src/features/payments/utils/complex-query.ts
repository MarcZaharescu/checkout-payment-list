import type { Currency } from "@app-types/payment";
import { parseCurrency } from "./filters";

const AND = / and /i;

interface ComplexQuery {
  id: string;
  currency: Currency;
}

export function isComplexQuery(text: string): boolean {
  return AND.test(text);
}

function findValue(parts: string[], field: "id" | "currency"): string {
  const prefix = `${field}:`;
  const part = parts.find((text) => text.toLowerCase().startsWith(prefix));
  return part?.slice(prefix.length) ?? "";
}

/** Reads `id:pay_12 AND currency:AUD`. Any other form gives null. */
export function parseComplexQuery(text: string): ComplexQuery | null {
  const parts = text.split(AND);
  if (parts.length !== 2) return null;

  const id = findValue(parts, "id");
  const currency = parseCurrency(findValue(parts, "currency").toUpperCase());
  return id && currency ? { id, currency } : null;
}
