import { DomainException } from './domain.exception';

export class ValidationDomainException extends DomainException {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400, false);
  }
}
