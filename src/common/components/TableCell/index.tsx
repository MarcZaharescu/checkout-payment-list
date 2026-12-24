import type { ReactNode } from "react";

export interface TableCellProps {
  children: ReactNode;
}

export function TableCell({ children }: TableCellProps) {
  return <td className="whitespace-nowrap p-4">{children}</td>;
}
