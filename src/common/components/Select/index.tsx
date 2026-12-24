import type { ReactNode } from "react";

export interface SelectProps {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

export function Select({ ariaLabel, value, onChange, children }: SelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="cursor-pointer rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm focus:border-blue-600 focus:outline-none focus:ring focus:ring-blue-500/40"
    >
      {children}
    </select>
  );
}
