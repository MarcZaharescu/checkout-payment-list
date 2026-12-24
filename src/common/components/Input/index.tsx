import type { Ref } from "react";

export interface InputProps {
  ariaLabel: string;
  type: "text" | "search";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  ariaLabel,
  type,
  value,
  onChange,
  placeholder,
  maxLength,
  ref,
}: InputProps) {
  return (
    <input
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm placeholder:text-gray-500 focus:border-blue-600 focus:outline-none focus:ring focus:ring-blue-500/40"
    />
  );
}
