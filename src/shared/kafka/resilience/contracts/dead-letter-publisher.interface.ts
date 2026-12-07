import { KafkaErrorCategory } from './kafka-error-classifier.interface';

export interface DeadLetterRecord {
  readonly originalTopic: string;
  readonly partition: number;
  readonly offset: string;
  readonly pattern: string;
  readonly payload: string | null;
  readonly errorCategory: KafkaErrorCategory;
  readonly statusCode: number;
  readonly errorMessage: string;
  readonly attempts: number;
  readonly timestamp: string;
}

export interface IDeadLetterPublisher {
  publish(record: DeadLetterRecord): Promise<void>;
}
