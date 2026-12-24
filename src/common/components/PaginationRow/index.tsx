import type { ReactNode } from "react";

export interface PaginationRowProps {
  children: ReactNode;
}

export function PaginationRow({ children }: PaginationRowProps) {
  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 text-sm text-gray-700">
      {children}
    </div>
  );
}
