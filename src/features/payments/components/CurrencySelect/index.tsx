import { CURRENCIES } from "@constants";
import { I18N } from "@constants/i18n";

export interface CurrencySelectProps {
  /** An empty string means all currencies. */
  currency: string;
  onChange: (currency: string) => void;
}

export function CurrencySelect({ currency, onChange }: CurrencySelectProps) {
  return (
    <select
      aria-label={I18N.CURRENCY_FILTER_LABEL}
      value={currency}
      onChange={(event) => onChange(event.target.value)}
      className="cursor-pointer rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm focus:border-blue-600 focus:outline-none focus:ring focus:ring-blue-500/40 md:self-stretch"
    >
      <option value="">{I18N.CURRENCIES_OPTION}</option>
      {CURRENCIES.map((code) => (
        <option key={code} value={code}>
          {code}
        </option>
      ))}
    </select>
  );
}
