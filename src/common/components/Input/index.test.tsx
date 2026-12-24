import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Input } from ".";

test("has a name, a placeholder and the given value", () => {
  render(
    <Input
      type="text"
      ariaLabel="City"
      placeholder="Type a city"
      value="Paris"
      onChange={() => {}}
    />,
  );

  const input = screen.getByRole("textbox", { name: "City" });
  expect(input).toHaveValue("Paris");
  expect(input).toHaveAttribute("placeholder", "Type a city");
});

test("reports the new text when the user types", async () => {
  const onChange = vi.fn();
  render(
    <Input type="text" ariaLabel="City" value="Pari" onChange={onChange} />,
  );

  await userEvent.type(screen.getByRole("textbox"), "s");

  expect(onChange).toHaveBeenCalledExactlyOnceWith("Paris");
});

test("accepts no more text at maxLength", async () => {
  const onChange = vi.fn();
  render(
    <Input
      type="text"
      ariaLabel="City"
      maxLength={5}
      value="Paris"
      onChange={onChange}
    />,
  );

  await userEvent.type(screen.getByRole("textbox"), "x");

  expect(onChange).not.toHaveBeenCalled();
});
