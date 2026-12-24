import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import type { PaymentStatus } from "@app-types/payment";
import { StatusBadge } from ".";

const UNKNOWN_STATUS = "on_hold" as PaymentStatus;

test.each<PaymentStatus>([
  "completed",
  "pending",
  "failed",
  "refunded",
  UNKNOWN_STATUS,
])("shows the status %s as text", (status) => {
  render(<StatusBadge status={status} />);

  expect(screen.getByText(status)).toBeInTheDocument();
});
