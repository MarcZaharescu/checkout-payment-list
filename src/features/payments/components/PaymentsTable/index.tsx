import { I18N } from "@constants/i18n";
import type { Payment } from "@app-types/payment";
import { formatAmount, formatDate } from "@features/payments/lib/format";
import { StatusBadge } from "@features/payments/components/StatusBadge";

export interface PaymentsTableProps {
  payments: Payment[];
}

const HEADERS = [
  I18N.TABLE_HEADER_PAYMENT_ID,
  I18N.TABLE_HEADER_DATE,
  I18N.TABLE_HEADER_AMOUNT,
  I18N.TABLE_HEADER_CUSTOMER,
  I18N.TABLE_HEADER_CURRENCY,
  I18N.TABLE_HEADER_STATUS,
];

const CELL = "whitespace-nowrap p-4";

export function PaymentsTable({ payments }: PaymentsTableProps) {
  return (
    <div
      role="group"
      aria-label={I18N.PAGE_TITLE}
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
    >
      <table className="min-w-full text-left">
        <thead className="border-b-2 border-gray-200 bg-gray-100">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} scope="col" className={`${CELL} font-semibold`}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-sm text-gray-600">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-slate-100">
              <td className={CELL}>{payment.id}</td>
              <td className={CELL}>{formatDate(payment.date)}</td>
              <td className={CELL}>{formatAmount(payment.amount)}</td>
              <td className={CELL}>
                {payment.customerName || I18N.EMPTY_CUSTOMER}
              </td>
              <td className={CELL}>
                {payment.currency || I18N.EMPTY_CURRENCY}
              </td>
              <td className={CELL}>
                <StatusBadge status={payment.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
