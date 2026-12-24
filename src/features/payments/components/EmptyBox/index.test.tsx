import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { EmptyBox } from "./index";

test("on a later page has a button that asks for page 1", async () => {
  const onPageChange = vi.fn();
  render(<EmptyBox page={99} onPageChange={onPageChange} />);

  expect(screen.getByRole("status")).toHaveTextContent(I18N.NO_PAYMENTS_FOUND);
  await userEvent.click(
    screen.getByRole("button", { name: I18N.GO_TO_FIRST_PAGE }),
  );

  expect(onPageChange.mock.calls).toEqual([[1]]);
});

test("on page 1 has the message and no button", () => {
  render(<EmptyBox page={1} onPageChange={() => {}} />);

  expect(screen.getByRole("status")).toHaveTextContent(I18N.NO_PAYMENTS_FOUND);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
