import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { StatusBadge } from ".";

function colourOf(status: string) {
  render(<StatusBadge status={status} />);
  return screen.getByText(status).className;
}

test("shows an unknown status as text", () => {
  render(<StatusBadge status="on_hold" />);

  expect(screen.getByText("on_hold")).toBeInTheDocument();
});

test("gives completed, pending, failed and refunded different colours", () => {
  const colours = ["completed", "pending", "failed", "refunded"].map(colourOf);

  expect(new Set(colours).size).toBe(4);
});

test("gives an unknown status the neutral colour of a refund", () => {
  expect(colourOf("on_hold")).toBe(colourOf("refunded"));
});
