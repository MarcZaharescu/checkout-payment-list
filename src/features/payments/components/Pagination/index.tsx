import { Button } from "@common/components/Button";
import { PaginationRow } from "@common/components/PaginationRow";
import { I18N } from "@constants/i18n";
import { hasNext, hasPrevious } from "@features/payments/utils/pagination";

export interface PaginationProps {
  page: number;
  totalPayments: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  totalPayments,
  onPageChange,
}: PaginationProps) {
  return (
    <PaginationRow>
      <Button
        variant="outline"
        disabled={!hasPrevious(page)}
        onClick={() => onPageChange(page - 1)}
      >
        {I18N.PREVIOUS_BUTTON}
      </Button>
      <span aria-live="polite">{`${I18N.PAGE_LABEL} ${page}`}</span>
      <Button
        variant="outline"
        disabled={!hasNext(page, totalPayments)}
        onClick={() => onPageChange(page + 1)}
      >
        {I18N.NEXT_BUTTON}
      </Button>
    </PaginationRow>
  );
}
