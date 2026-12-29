import { KafkaRetriableException, RpcException } from '@nestjs/microservices';
import { DomainException } from '../../../domain/exceptions/domain.exception';
import {
  IKafkaErrorClassifier,
  KafkaErrorCategory,
  KafkaErrorClassification,
} from '../contracts/kafka-error-classifier.interface';

const TRANSIENT_ERROR_CODES = new Set<string>([
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ECONNRESET',
  'ESOCKET',
  'ENOTFOUND',
  'EPIPE',
  'EHOSTUNREACH',
  'ELOGIN',
  'ETIMEOUT',
  '08S01',
  '08001',
  '1205',
]);

const TRANSIENT_MESSAGE_PATTERNS: RegExp[] = [
  /sql server.*is down/i,
  /communication link failure/i,
  /connection is closed/i,
  /connection lost/i,
  /query timeout/i,
  /request failed to complete/i,
  /failed to connect/i,
  /econnrefused|etimedout|econnreset|esocket/i,
  /deadlock/i,
];

export class DefaultKafkaErrorClassifier implements IKafkaErrorClassifier {
  classify(error: unknown): KafkaErrorClassification {
    if (error instanceof DomainException) {
      return {
        category: error.isRetryable
          ? KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE
          : KafkaErrorCategory.NON_RETRYABLE_BUSINESS,
        isRetryable: error.isRetryable,
        statusCode: error.statusCode,
        message: error.message,
      };
    }

    if (error instanceof KafkaRetriableException) {
      return {
        category: KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE,
        isRetryable: true,
        statusCode: 503,
        message: this.extractMessage(error.getError(), error.message),
      };
    }

    if (error instanceof RpcException) {
      return this.classifyRpcException(error);
    }

    const message = this.extractMessage(error, 'Unexpected error');
    const isTransient = this.isTransientError(error, message);

    if (isTransient) {
      return {
        category: KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE,
        isRetryable: true,
        statusCode: 503,
        message,
      };
    }

    return {
      category: KafkaErrorCategory.UNEXPECTED_PERMANENT,
      isRetryable: false,
      statusCode: 500,
      message,
    };
  }

  private classifyRpcException(error: RpcException): KafkaErrorClassification {
    const raw = error.getError();
    let payload: unknown = raw;

    if (
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'object' &&
      (payload as { error: unknown }).error !== null
    ) {
      payload = (payload as { error: unknown }).error;
    }

    const statusCode =
      payload &&
      typeof payload === 'object' &&
      'statusCode' in payload &&
      typeof (payload as { statusCode: unknown }).statusCode === 'number'
        ? (payload as { statusCode: number }).statusCode
        : 500;

    const message = this.extractMessage(payload, error.message);

    if (statusCode >= 400 && statusCode < 500) {
      return {
        category: KafkaErrorCategory.NON_RETRYABLE_BUSINESS,
        isRetryable: false,
        statusCode,
        message,
      };
    }

    if (this.isTransientError(raw, message)) {
      return {
        category: KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE,
        isRetryable: true,
        statusCode: 503,
        message,
      };
    }

    return {
      category: KafkaErrorCategory.UNEXPECTED_PERMANENT,
      isRetryable: false,
      statusCode,
      message,
    };
  }

  private isTransientError(error: unknown, message: string): boolean {
    if (error && typeof error === 'object') {
      const candidate = error as {
        code?: string | number;
        number?: string | number;
        sqlState?: string;
        odbcErrors?: Array<{ state?: string }>;
      };

      const codes = [
        candidate.code,
        candidate.number,
        candidate.sqlState,
        ...(Array.isArray(candidate.odbcErrors)
          ? candidate.odbcErrors.map((e) => e?.state)
          : []),
      ]
        .filter((c) => c !== undefined && c !== null)
        .map((c) => String(c).toUpperCase());

      if (codes.some((code) => TRANSIENT_ERROR_CODES.has(code))) {
        return true;
      }
    }

    return TRANSIENT_MESSAGE_PATTERNS.some((pattern) => pattern.test(message));
  }

  private extractMessage(source: unknown, fallback: string): string {
    if (typeof source === 'string' && source.trim().length > 0) {
      return source;
    }

    if (source instanceof Error && source.message) {
      return source.message;
    }

    if (source && typeof source === 'object' && 'message' in source) {
      const msg = (source as { message: unknown }).message;
      if (Array.isArray(msg)) {
        return msg.join(', ');
      }
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg;
      }
    }

    return fallback || 'Unexpected error';
  }
}
