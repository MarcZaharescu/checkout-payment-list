import { I18N } from "@constants/i18n";
import { MessageBox } from "@common/components/MessageBox";

export interface ErrorMessageProps {
  status: number | null;
}

const MESSAGES = new Map<number | null, string>([
  [404, I18N.PAYMENT_NOT_FOUND],
  [500, I18N.INTERNAL_SERVER_ERROR],
]);

export function ErrorMessage({ status }: ErrorMessageProps) {
  return (
    <MessageBox>{MESSAGES.get(status) ?? I18N.SOMETHING_WENT_WRONG}</MessageBox>
  );
}
