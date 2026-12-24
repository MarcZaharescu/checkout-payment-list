import { PAGE_SIZE } from "@constants";

export function hasPrevious(page: number): boolean {
  return page > 1;
}

export function hasNext(page: number, totalPayments: number): boolean {
  return page * PAGE_SIZE < totalPayments;
}
