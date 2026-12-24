import { PAGE_SIZE } from "@features/payments/config";

export function hasPrevious(page: number): boolean {
  return page > 1;
}

export function hasNext(page: number, totalPayments: number): boolean {
  return page * PAGE_SIZE < totalPayments;
}
