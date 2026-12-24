import { I18N } from "@constants/i18n";
import { hasNext, hasPrevious } from "@features/payments/lib/pages";

export interface PaginationProps {
  page: number;
  totalPayments: number;
  onPageChange: (page: number) => void;
}

const BUTTON =
  "rounded-md border border-gray-300 bg-white px-3 py-1 hover:bg-gray-100 disabled:pointer-events-none disabled:opacity-50";

export function Pagination({
  page,
  totalPayments,
  onPageChange,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 text-sm text-gray-700">
      <button
        type="button"
        disabled={!hasPrevious(page)}
        onClick={() => onPageChange(page - 1)}
        className={BUTTON}
      >
        {I18N.PREVIOUS_BUTTON}
      </button>
      <span aria-live="polite">{`${I18N.PAGE_LABEL} ${page}`}</span>
      <button
        type="button"
        disabled={!hasNext(page, totalPayments)}
        onClick={() => onPageChange(page + 1)}
        className={BUTTON}
      >
        {I18N.NEXT_BUTTON}
      </button>
    </div>
  );
}
