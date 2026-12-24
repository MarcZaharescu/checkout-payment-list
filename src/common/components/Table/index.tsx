import type { ReactNode } from "react";

export interface TableProps {
  ariaLabel: string;
  children: ReactNode;
}

export function Table({ ariaLabel, children }: TableProps) {
  return (
    // Without the tab stop, a keyboard user cannot scroll a wide table on a phone.
    <div
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
    >
      <table className="min-w-full text-left">{children}</table>
    </div>
  );
}
