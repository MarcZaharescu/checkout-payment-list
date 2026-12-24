import type { ReactNode } from "react";

export interface TableRowProps {
  children: ReactNode;
}

export function TableRow({ children }: TableRowProps) {
  return <tr className="hover:bg-slate-100">{children}</tr>;
}
