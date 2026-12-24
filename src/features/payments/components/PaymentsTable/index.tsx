import type { Payment } from "@app-types/payment";
import { Table } from "@common/components/Table";
import { TableBody } from "@common/components/TableBody";
import { TableHead } from "@common/components/TableHead";
import { TableHeader } from "@common/components/TableHeader";
import { I18N } from "@constants/i18n";
import { PaymentRow } from "@features/payments/components/PaymentRow";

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

export function PaymentsTable({ payments }: PaymentsTableProps) {
  return (
    <Table ariaLabel={I18N.PAGE_TITLE}>
      <TableHead>
        <tr>
          {HEADERS.map((header) => (
            <TableHeader key={header}>{header}</TableHeader>
          ))}
        </tr>
      </TableHead>
      <TableBody>
        {payments.map((payment) => (
          <PaymentRow key={payment.id} payment={payment} />
        ))}
      </TableBody>
    </Table>
  );
}
