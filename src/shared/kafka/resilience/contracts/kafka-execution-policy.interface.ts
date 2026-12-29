import { KafkaErrorClassification } from './kafka-error-classifier.interface';

export interface KafkaExecutionMetadata {
  readonly originalTopic: string;
  readonly partition: number;
  readonly offset: string;
  readonly pattern: string;
  readonly rawPayload: string | null;
  readonly heartbeat?: () => Promise<void>;
}

export interface KafkaExecutionResult {
  readonly succeeded: boolean;
  readonly attempts: number;
  readonly classification?: KafkaErrorClassification;
}

export interface IKafkaMessageExecutionPolicy {
  execute(
    operation: (attempt: number) => Promise<void>,
    metadata: KafkaExecutionMetadata,
  ): Promise<KafkaExecutionResult>;
}
