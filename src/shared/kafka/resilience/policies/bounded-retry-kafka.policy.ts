import { Logger } from '@nestjs/common';
import { IDeadLetterPublisher } from '../contracts/dead-letter-publisher.interface';
import { IKafkaErrorClassifier } from '../contracts/kafka-error-classifier.interface';
import {
  IKafkaMessageExecutionPolicy,
  KafkaExecutionMetadata,
  KafkaExecutionResult,
} from '../contracts/kafka-execution-policy.interface';

export interface BoundedRetryPolicyOptions {
  readonly maxAttempts?: number;
  readonly initialDelayMs?: number;
  readonly maxDelayMs?: number;
  readonly sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export class BoundedRetryKafkaPolicy implements IKafkaMessageExecutionPolicy {
  private readonly logger = new Logger(BoundedRetryKafkaPolicy.name);
  private readonly maxAttempts: number;
  private readonly initialDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(
    private readonly errorClassifier: IKafkaErrorClassifier,
    private readonly deadLetterPublisher: IDeadLetterPublisher,
    options: BoundedRetryPolicyOptions = {},
  ) {
    this.maxAttempts = Math.max(1, options.maxAttempts ?? 3);
    this.initialDelayMs = Math.max(0, options.initialDelayMs ?? 500);
    this.maxDelayMs = Math.max(this.initialDelayMs, options.maxDelayMs ?? 4000);
    this.sleep = options.sleep ?? defaultSleep;
  }

  async execute(
    operation: (attempt: number) => Promise<void>,
    metadata: KafkaExecutionMetadata,
  ): Promise<KafkaExecutionResult> {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        await operation(attempt);
        return { succeeded: true, attempts: attempt };
      } catch (error) {
        const classification = this.errorClassifier.classify(error);
        const canRetry =
          classification.isRetryable && attempt < this.maxAttempts;

        if (!canRetry) {
          await this.safePublishDeadLetter(metadata, classification, attempt);
          return {
            succeeded: false,
            attempts: attempt,
            classification,
          };
        }

        const delayMs = Math.min(
          this.initialDelayMs * Math.pow(2, attempt - 1),
          this.maxDelayMs,
        );

        this.logger.warn(
          `[Transient Retry ${attempt}/${this.maxAttempts}] Topic: ${metadata.originalTopic}, ` +
            `Partition: ${metadata.partition}, Offset: ${metadata.offset}, ` +
            `Pattern: ${metadata.pattern}, Reason: ${classification.message}. ` +
            `Retrying in ${delayMs}ms...`,
        );

        await this.safeHeartbeat(metadata.heartbeat);
        await this.sleep(delayMs);
        await this.safeHeartbeat(metadata.heartbeat);
      }
    }

    return { succeeded: false, attempts: this.maxAttempts };
  }

  private async safeHeartbeat(heartbeat?: () => Promise<void>): Promise<void> {
    if (!heartbeat) return;
    try {
      await heartbeat();
    } catch {
      // Heartbeat failure should not prevent safe retry/completion flow
    }
  }

  private async safePublishDeadLetter(
    metadata: KafkaExecutionMetadata,
    classification: {
      category: any;
      statusCode: number;
      message: string;
    },
    attempts: number,
  ): Promise<void> {
    try {
      await this.deadLetterPublisher.publish({
        originalTopic: metadata.originalTopic,
        partition: metadata.partition,
        offset: metadata.offset,
        pattern: metadata.pattern,
        payload: metadata.rawPayload,
        errorCategory: classification.category,
        statusCode: classification.statusCode,
        errorMessage: classification.message,
        attempts,
        timestamp: new Date().toISOString(),
      });
    } catch (dlqError) {
      this.logger.error(
        `Failed to publish dead letter record for offset ${metadata.offset}: ${
          dlqError instanceof Error ? dlqError.message : String(dlqError)
        }`,
      );
    }
  }
}
