import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import { ErrorMessage } from ".";

test.each([
  [404, I18N.PAYMENT_NOT_FOUND],
  [500, I18N.INTERNAL_SERVER_ERROR],
  [401, I18N.SOMETHING_WENT_WRONG],
  [null, I18N.SOMETHING_WENT_WRONG],
])("for the status %s shows the alert %s", (status, message) => {
  render(<ErrorMessage status={status} />);

  expect(screen.getByRole("alert")).toHaveTextContent(message);
});
