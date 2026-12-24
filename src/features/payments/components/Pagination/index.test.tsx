import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { Pagination } from "./index";

const button = (name: string) => screen.getByRole("button", { name });

test("announces the page and asks for the page before or after it", async () => {
  const onPageChange = vi.fn();
  render(
    <Pagination page={2} totalPayments={11} onPageChange={onPageChange} />,
  );

  expect(screen.getByText(`${I18N.PAGE_LABEL} 2`)).toHaveAttribute(
    "aria-live",
    "polite",
  );
  await userEvent.click(button(I18N.PREVIOUS_BUTTON));
  await userEvent.click(button(I18N.NEXT_BUTTON));

  expect(onPageChange.mock.calls).toEqual([[1], [3]]);
});

test("disables both buttons when there is one page", () => {
  render(<Pagination page={1} totalPayments={5} onPageChange={() => {}} />);

  expect(button(I18N.PREVIOUS_BUTTON)).toBeDisabled();
  expect(button(I18N.NEXT_BUTTON)).toBeDisabled();
});
