import { PAGE_SIZE } from "@features/payments/config";

export function toQueryParams(page: number): URLSearchParams {
  return new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
}
