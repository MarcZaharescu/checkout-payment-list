import type { ReactNode } from "react";

export interface TitleProps {
  children: ReactNode;
}

export function Title({ children }: TitleProps) {
  return (
    <h2 className="mb-6 text-2xl font-semibold text-gray-800">{children}</h2>
  );
}
