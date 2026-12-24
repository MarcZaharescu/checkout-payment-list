import type { ReactNode } from "react";

export interface TableBodyProps {
  children: ReactNode;
}

export function TableBody({ children }: TableBodyProps) {
  return <tbody className="text-sm text-gray-600">{children}</tbody>;
}
