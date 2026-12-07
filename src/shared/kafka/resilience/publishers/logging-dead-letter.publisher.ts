import { Logger } from '@nestjs/common';
import {
  DeadLetterRecord,
  IDeadLetterPublisher,
} from '../contracts/dead-letter-publisher.interface';
import { KafkaErrorCategory } from '../contracts/kafka-error-classifier.interface';

export class LoggingDeadLetterPublisher implements IDeadLetterPublisher {
  private readonly logger = new Logger('KafkaDeadLetter');

  async publish(record: DeadLetterRecord): Promise<void> {
    try {
      const summary = JSON.stringify({
        topic: record.originalTopic,
        partition: record.partition,
        offset: record.offset,
        pattern: record.pattern,
        category: record.errorCategory,
        statusCode: record.statusCode,
        attempts: record.attempts,
        error: record.errorMessage,
        timestamp: record.timestamp,
        payloadPreview: record.payload
          ? record.payload.slice(0, 1000)
          : null,
      });

      if (record.errorCategory === KafkaErrorCategory.NON_RETRYABLE_BUSINESS) {
        this.logger.warn(
          `[Skipped Non-Retryable Message] Offset committed safely: ${summary}`,
        );
      } else {
        this.logger.error(
          `[DLQ Quarantine] Message isolated after ${record.attempts} attempt(s); offset committed safely: ${summary}`,
        );
      }
    } catch {
      // Never allow DLQ logging to crash or hang the Kafka consumer
    }
  }
}
