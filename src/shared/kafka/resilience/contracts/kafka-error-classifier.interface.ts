export enum KafkaErrorCategory {
  NON_RETRYABLE_BUSINESS = 'NON_RETRYABLE_BUSINESS',
  TRANSIENT_INFRASTRUCTURE = 'TRANSIENT_INFRASTRUCTURE',
  UNEXPECTED_PERMANENT = 'UNEXPECTED_PERMANENT',
}

export interface KafkaErrorClassification {
  readonly category: KafkaErrorCategory;
  readonly isRetryable: boolean;
  readonly statusCode: number;
  readonly message: string;
}

export interface IKafkaErrorClassifier {
  classify(error: unknown): KafkaErrorClassification;
}
