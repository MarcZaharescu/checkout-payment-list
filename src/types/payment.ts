export type PaymentStatus = "completed" | "pending" | "failed" | "refunded";

export type Currency =
  "USD" | "EUR" | "GBP" | "AUD" | "CAD" | "ZAR" | "JPY" | "CZK";

export interface Payment {
  id: string;
  customerName: string;
  amount: number;
  customerAddress: string;
  currency: Currency;
  status: PaymentStatus;
  /** ISO 8601 text, because JSON has no date type. */
  date: string;
  description: string;
}

export interface PaymentSearchResponse {
  payments: Payment[];
  total: number;
  page: number;
  pageSize: number;
}
