import type { ReactNode } from "react";

export interface TableHeaderProps {
  children: ReactNode;
}

export function TableHeader({ children }: TableHeaderProps) {
  return (
    <th scope="col" className="whitespace-nowrap p-4 font-semibold">
      {children}
    </th>
  );
}
