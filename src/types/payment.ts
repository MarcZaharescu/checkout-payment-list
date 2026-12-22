export interface Payment {
  id: string;
  customerName?: string | null;
  amount: number;
  customerAddress?: string;
  currency?: string | null;
  // A string, not a union: a new status from the API must not break the list.
  status: string;
  date: string;
  description?: string;
  clientId?: string;
}

export interface PaymentSearchResponse {
  payments: Payment[];
  total: number;
  page: number;
  pageSize: number;
}
