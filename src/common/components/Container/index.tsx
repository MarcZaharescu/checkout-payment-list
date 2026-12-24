import type { ReactNode } from "react";

export interface ContainerProps {
  children: ReactNode;
}

export function Container({ children }: ContainerProps) {
  return <div className="mx-auto w-full max-w-6xl px-4 py-10">{children}</div>;
}
