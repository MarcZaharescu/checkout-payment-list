import type { ReactNode } from "react";

export interface TableHeadProps {
  children: ReactNode;
}

export function TableHead({ children }: TableHeadProps) {
  return (
    <thead className="border-b-2 border-gray-200 bg-gray-100">
      <tr>{children}</tr>
    </thead>
  );
}
