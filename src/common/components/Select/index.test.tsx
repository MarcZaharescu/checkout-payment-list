import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Select } from ".";

test("has a name, shows the given value and reports the option that the user picks", async () => {
  const onChange = vi.fn();
  render(
    <Select ariaLabel="Size" value="m" onChange={onChange}>
      <option value="s">Small</option>
      <option value="m">Medium</option>
    </Select>,
  );

  const select = screen.getByRole("combobox", { name: "Size" });
  expect(select).toHaveDisplayValue("Medium");
  await userEvent.selectOptions(select, "Small");

  expect(onChange).toHaveBeenCalledExactlyOnceWith("s");
});
