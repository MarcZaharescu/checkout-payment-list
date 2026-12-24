import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { TableBody } from "@common/components/TableBody";
import { TableCell } from "@common/components/TableCell";
import { TableHead } from "@common/components/TableHead";
import { TableHeader } from "@common/components/TableHeader";
import { TableRow } from "@common/components/TableRow";
import { Table } from ".";

test("has a named scroll area with keyboard focus, column headers and cells", async () => {
  render(
    <Table ariaLabel="Fruit">
      <TableHead>
        <tr>
          <TableHeader>Name</TableHeader>
        </tr>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>Apple</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );

  await userEvent.tab();

  expect(screen.getByRole("group", { name: "Fruit" })).toHaveFocus();
  expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
    "scope",
    "col",
  );
  expect(screen.getByRole("cell", { name: "Apple" })).toBeInTheDocument();
});
