import { ArgumentsHost, Catch, RpcExceptionFilter } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { DomainException } from '../../domain/exceptions/domain.exception';

@Catch(DomainException)
export class DomainRpcExceptionFilter
  implements RpcExceptionFilter<DomainException>
{
  catch(exception: DomainException, _host: ArgumentsHost): Observable<never> {
    return throwError(() => ({
      statusCode: exception.statusCode,
      code: exception.code,
      message: exception.message,
    }));
  }
}
