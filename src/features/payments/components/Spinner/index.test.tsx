import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Spinner } from ".";

test("is hidden from screen readers", () => {
  const { container } = render(<Spinner />);

  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
});
