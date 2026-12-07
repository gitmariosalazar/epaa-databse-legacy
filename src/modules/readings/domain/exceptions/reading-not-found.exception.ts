import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class ReadingNotFoundException extends DomainException {
  constructor(message: string) {
    super(message, 'READING_NOT_FOUND', 404, false);
  }
}
