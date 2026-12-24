import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import type { PaymentStatus } from "@app-types/payment";
import { StatusBadge } from ".";

const STATUSES: PaymentStatus[] = [
  "completed",
  "pending",
  "failed",
  "refunded",
];
const UNKNOWN_STATUS = "on_hold" as PaymentStatus;

function colourOf(status: PaymentStatus) {
  render(<StatusBadge status={status} />);
  return screen.getByText(status).className;
}

test("shows an unknown status as text", () => {
  render(<StatusBadge status={UNKNOWN_STATUS} />);

  expect(screen.getByText("on_hold")).toBeInTheDocument();
});

test("gives completed, pending, failed and refunded different colours", () => {
  const colours = STATUSES.map(colourOf);

  expect(new Set(colours).size).toBe(4);
});

test("gives an unknown status the neutral colour of a refund", () => {
  expect(colourOf(UNKNOWN_STATUS)).toBe(colourOf("refunded"));
});
