import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Button } from ".";

test("does not submit a form unless its type is submit", async () => {
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  render(
    <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
      <Button>Plain</Button>
      <Button type="submit">Send</Button>
    </form>,
  );

  await userEvent.click(screen.getByRole("button", { name: "Plain" }));
  expect(onSubmit).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(onSubmit).toHaveBeenCalledOnce();
});

test("calls onClick, and not while it is disabled", async () => {
  const onClick = vi.fn();
  const { rerender } = render(<Button onClick={onClick}>Go</Button>);
  await userEvent.click(screen.getByRole("button"));

  rerender(
    <Button onClick={onClick} disabled>
      Go
    </Button>,
  );
  await userEvent.click(screen.getByRole("button"));

  expect(onClick).toHaveBeenCalledOnce();
});
