import type { ReactNode } from "react";

export interface FilterRowProps {
  children: ReactNode;
}

export function FilterRow({ children }: FilterRowProps) {
  return <div className="mb-6 flex flex-col gap-4 md:flex-row">{children}</div>;
}
