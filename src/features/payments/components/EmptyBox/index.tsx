import { Button } from "@common/components/Button";
import { I18N } from "@constants/i18n";

export interface EmptyBoxProps {
  page: number;
  onPageChange: (page: number) => void;
}

export function EmptyBox({ page, onPageChange }: EmptyBoxProps) {
  return (
    <div
      role="status"
      className="space-y-2 rounded-md bg-gray-50 p-4 text-center text-gray-600"
    >
      <p>{I18N.NO_PAYMENTS_FOUND}</p>
      {page > 1 && (
        <Button onClick={() => onPageChange(1)}>{I18N.GO_TO_FIRST_PAGE}</Button>
      )}
    </div>
  );
}
