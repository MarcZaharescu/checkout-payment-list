import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Currency, Payment } from "@app-types/payment";
import { I18N } from "@constants/i18n";
import { PaymentRow } from ".";

const payment: Payment = {
  id: "pay_1",
  customerName: "Test Customer",
  amount: 250,
  customerAddress: "1 Test St",
  currency: "USD",
  status: "completed",
  date: "2024-04-15T10:00:00",
  description: "Test payment",
};

function cellTextsOf(shown: Payment) {
  render(
    <table>
      <tbody>
        <PaymentRow payment={shown} />
      </tbody>
    </table>,
  );
  return screen.getAllByRole("cell").map((cell) => cell.textContent);
}

test("shows the payment in one row, with a formatted date and amount", () => {
  expect(cellTextsOf(payment)).toEqual([
    "pay_1",
    "15/04/2024, 10:00:00",
    "250.00",
    "Test Customer",
    "USD",
    "completed",
  ]);
  expect(screen.getAllByRole("row")).toHaveLength(1);
});

test("shows the empty-value text for an empty customer and currency", () => {
  const texts = cellTextsOf({
    ...payment,
    customerName: "",
    currency: "" as Currency,
  });

  expect(texts[3]).toBe(I18N.EMPTY_CUSTOMER);
  expect(texts[4]).toBe(I18N.EMPTY_CURRENCY);
});

test("still shows the payment when the API sends no date and no amount", () => {
  const texts = cellTextsOf({
    ...payment,
    date: null as unknown as string,
    amount: null as unknown as number,
  });

  expect(texts).toEqual([
    "pay_1",
    I18N.EMPTY_CUSTOMER,
    I18N.EMPTY_CUSTOMER,
    "Test Customer",
    "USD",
    "completed",
  ]);
});
