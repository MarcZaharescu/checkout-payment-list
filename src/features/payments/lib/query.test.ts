import { expect, test } from "vitest";
import { toQueryParams } from "./query";

test("builds page=1&pageSize=5 for page 1", () => {
  expect(toQueryParams(1).toString()).toBe("page=1&pageSize=5");
});
