import { I18N } from "@constants/i18n";

export interface EmptyBoxProps {
  page: number;
  onPageChange: (page: number) => void;
}

export function EmptyBox({ page, onPageChange }: EmptyBoxProps) {
  return (
    <div
      role="status"
      className="rounded-md bg-gray-50 p-4 text-center text-gray-600"
    >
      <p>{I18N.NO_PAYMENTS_FOUND}</p>
      {page > 1 && (
        <button
          type="button"
          onClick={() => onPageChange(1)}
          className="mt-2 bg-transparent text-blue-700 underline hover:text-blue-900"
        >
          {I18N.GO_TO_FIRST_PAGE}
        </button>
      )}
    </div>
  );
}
