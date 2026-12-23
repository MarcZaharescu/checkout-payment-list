import { I18N } from "@constants/i18n";
import { MAX_SEARCH_LENGTH } from "@features/payments/config";

export interface PaymentFiltersProps {
  draft: string;
  onDraftChange: (draft: string) => void;
  onSubmit: () => void;
}

export function PaymentFilters({
  draft,
  onDraftChange,
  onSubmit,
}: PaymentFiltersProps) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mb-6 flex flex-col gap-4 md:flex-row md:items-center"
    >
      <input
        type="search"
        aria-label={I18N.SEARCH_LABEL}
        placeholder={I18N.SEARCH_PLACEHOLDER}
        maxLength={MAX_SEARCH_LENGTH}
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm placeholder:text-gray-500 focus:border-blue-600 focus:outline-none focus:ring focus:ring-blue-500/40 md:w-1/2"
      />
      <button
        type="submit"
        className="rounded-md bg-[#3d6cd1] px-4 py-2 text-white hover:bg-[#21419a]"
      >
        {I18N.SEARCH_BUTTON}
      </button>
    </form>
  );
}
