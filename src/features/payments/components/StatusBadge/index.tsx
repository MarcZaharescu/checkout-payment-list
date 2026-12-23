export interface StatusBadgeProps {
  status: string;
}

const NEUTRAL = "bg-gray-200 text-gray-700";

const COLOURS = new Map([
  ["completed", "bg-emerald-100 text-green-800"],
  ["pending", "bg-amber-100 text-amber-800"],
  ["failed", "bg-red-100 text-red-700"],
  // A refund is not a failure, so it is grey, not red.
  ["refunded", NEUTRAL],
]);

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`rounded-md px-3 py-1 text-xs font-semibold ${COLOURS.get(status) ?? NEUTRAL}`}
    >
      {status}
    </span>
  );
}
