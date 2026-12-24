import type { ReactNode } from "react";

export interface MessageBoxProps {
  children: ReactNode;
}

export function MessageBox({ children }: MessageBoxProps) {
  return (
    <div role="alert" className="rounded-md bg-red-100 p-4 text-red-700">
      {children}
    </div>
  );
}
