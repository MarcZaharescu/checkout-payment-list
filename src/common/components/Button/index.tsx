import type { ReactNode } from "react";

export interface ButtonProps {
  children: ReactNode;
  variant?: "default" | "primary" | "secondary" | "outline";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}

const BASE =
  "rounded-md border font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:pointer-events-none disabled:opacity-50";

const VARIANTS = {
  default:
    "border-transparent bg-slate-500 px-4 py-2 text-white hover:bg-slate-600",
  primary:
    "border-transparent bg-[#3d6cd1] px-4 py-2 text-white hover:bg-[#21419a]",
  secondary:
    "border-transparent bg-gray-500 px-4 py-2 text-white hover:bg-gray-600",
  outline: "border-gray-300 bg-white px-3 py-1 hover:bg-gray-100",
};

export function Button({
  children,
  variant = "default",
  type = "button",
  disabled = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${BASE} ${VARIANTS[variant]}`}
    >
      {children}
    </button>
  );
}
