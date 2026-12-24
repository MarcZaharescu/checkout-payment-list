import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { MessageBox } from ".";

test("shows its text as an alert", () => {
  render(<MessageBox>Some message</MessageBox>);

  expect(screen.getByRole("alert")).toHaveTextContent("Some message");
});
