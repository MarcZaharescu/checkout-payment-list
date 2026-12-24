import type { Payment } from "@app-types/payment";
import { TableCell } from "@common/components/TableCell";
import { TableRow } from "@common/components/TableRow";
import { I18N } from "@constants/i18n";
import { StatusBadge } from "@features/payments/components/StatusBadge";
import { formatAmount, formatDate } from "@features/payments/utils/format";

export interface PaymentRowProps {
  payment: Payment;
}

export function PaymentRow({ payment }: PaymentRowProps) {
  return (
    <TableRow>
      <TableCell>{payment.id}</TableCell>
      <TableCell>{formatDate(payment.date)}</TableCell>
      <TableCell>{formatAmount(payment.amount)}</TableCell>
      <TableCell>{payment.customerName || I18N.EMPTY_CUSTOMER}</TableCell>
      <TableCell>{payment.currency || I18N.EMPTY_CURRENCY}</TableCell>
      <TableCell>
        <StatusBadge status={payment.status} />
      </TableCell>
    </TableRow>
  );
}
