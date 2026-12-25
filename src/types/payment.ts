import type { CURRENCIES } from "@constants";

export type PaymentStatus = "completed" | "pending" | "failed" | "refunded";

export type Currency = (typeof CURRENCIES)[number];

/** An empty string means all currencies. */
export type CurrencyFilter = Currency | "";

export interface Payment {
  id: string;
  customerName: string;
  /** In the main unit, not cents: 150.5 is 150.50 EUR. Only for display: a calculation needs whole cents (docs/prd.md, Amounts). */
  amount: number;
  customerAddress: string;
  currency: Currency;
  status: PaymentStatus;
  /** ISO 8601 */
  date: string;
  description: string;
}

export interface PaymentSearchResponse {
  payments: Payment[];
  total: number;
  page: number;
  pageSize: number;
}
