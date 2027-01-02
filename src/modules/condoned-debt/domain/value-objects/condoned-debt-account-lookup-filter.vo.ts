import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import {
  CondonedDebtFilter,
  CondonedDebtFilterInput,
} from './condoned-debt-filter.vo';

export class CondonedDebtAccountLookupFilter {
  private constructor(public readonly baseFilter: CondonedDebtFilter) {}

  public static create(
    input: CondonedDebtFilterInput = {},
  ): CondonedDebtAccountLookupFilter {
    const baseFilter = CondonedDebtFilter.create(input);

    if (
      baseFilter.cadastralKey === null &&
      baseFilter.clientId === null &&
      baseFilter.search === null
    ) {
      throw new ValidationDomainException(
        'At least one lookup identifier ("cadastralKey", "clientId", or "search") is required.',
      );
    }

    return new CondonedDebtAccountLookupFilter(baseFilter);
  }
}
