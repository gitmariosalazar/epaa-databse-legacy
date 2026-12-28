import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class AccountingConnectionNotFoundException extends DomainException {
  constructor(searchValue: string) {
    super(
      `No connection or readings found for cadastral key or card ID: ${searchValue}`,
      'ACCOUNTING_CONNECTION_NOT_FOUND',
      404,
      false,
    );
  }
}
