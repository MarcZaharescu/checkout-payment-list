import type { CurrencyFilter } from "@app-types/payment";
import { Select } from "@common/components/Select";
import { CURRENCIES } from "@constants";
import { I18N } from "@constants/i18n";
import { parseCurrency } from "@features/payments/utils/filters";

export interface CurrencySelectProps {
  currency: CurrencyFilter;
  onChange: (currency: CurrencyFilter) => void;
}

export function CurrencySelect({ currency, onChange }: CurrencySelectProps) {
  return (
    <Select
      ariaLabel={I18N.CURRENCY_FILTER_LABEL}
      value={currency}
      onChange={(code) => onChange(parseCurrency(code))}
    >
      <option value="">{I18N.CURRENCIES_OPTION}</option>
      {CURRENCIES.map((code) => (
        <option key={code} value={code}>
          {code}
        </option>
      ))}
    </Select>
  );
}
