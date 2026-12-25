import { format, isValid, parseISO } from "date-fns";
import { I18N } from "@constants/i18n";

const NO_VALUE = I18N.EMPTY_CUSTOMER;

export function formatAmount(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return NO_VALUE;
  return amount.toFixed(2);
}

export function formatDate(date: string | null): string {
  // new Date() turns null into 1970 and 30 February into 1 March. parseISO rejects a wrong date.
  const parsed = parseISO(typeof date === "string" ? date : "");
  return isValid(parsed) ? format(parsed, "dd/MM/yyyy, HH:mm:ss") : NO_VALUE;
}
