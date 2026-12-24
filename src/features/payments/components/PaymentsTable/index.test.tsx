import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import type { Currency, Payment } from "@app-types/payment";
import { PaymentsTable } from ".";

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

const cellTexts = () =>
  screen.getAllByRole("cell").map((cell) => cell.textContent);

test("shows id, date, amount, customerName, currency and status, in this column order", () => {
  render(<PaymentsTable payments={[payment]} />);

  expect(
    screen.getAllByRole("columnheader").map((header) => header.textContent),
  ).toEqual([
    I18N.TABLE_HEADER_PAYMENT_ID,
    I18N.TABLE_HEADER_DATE,
    I18N.TABLE_HEADER_AMOUNT,
    I18N.TABLE_HEADER_CUSTOMER,
    I18N.TABLE_HEADER_CURRENCY,
    I18N.TABLE_HEADER_STATUS,
  ]);
  expect(cellTexts()).toEqual([
    "pay_1",
    "15/04/2024, 10:00:00",
    "250.00",
    "Test Customer",
    "USD",
    "completed",
  ]);
});

test("shows the empty-value text when customerName and currency are empty", () => {
  render(
    <PaymentsTable
      payments={[{ ...payment, customerName: "", currency: "" as Currency }]}
    />,
  );

  expect(cellTexts()[3]).toBe(I18N.EMPTY_CUSTOMER);
  expect(cellTexts()[4]).toBe(I18N.EMPTY_CURRENCY);
});
