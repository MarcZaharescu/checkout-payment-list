import { format } from "date-fns";

export function formatAmount(amount: number): string {
  return amount.toFixed(2);
}

export function formatDate(date: string): string {
  return format(new Date(date), "dd/MM/yyyy, HH:mm:ss");
}
