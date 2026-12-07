import { KafkaRetriableException, RpcException } from '@nestjs/microservices';
import { ReadingNotFoundException } from '../../../../modules/readings/domain/exceptions/reading-not-found.exception';
import { ValidationDomainException } from '../../../domain/exceptions/validation-domain.exception';
import { DefaultKafkaErrorClassifier } from '../classifiers/default-kafka-error.classifier';
import { KafkaErrorCategory } from '../contracts/kafka-error-classifier.interface';
import { BoundedRetryKafkaPolicy } from '../policies/bounded-retry-kafka.policy';
import {
  DeadLetterRecord,
  IDeadLetterPublisher,
} from '../contracts/dead-letter-publisher.interface';

describe('DefaultKafkaErrorClassifier', () => {
  const classifier = new DefaultKafkaErrorClassifier();

  it('classifies ReadingNotFoundException as non-retryable 404 business error', () => {
    const result = classifier.classify(
      new ReadingNotFoundException('Reading to update not found'),
    );

    expect(result).toEqual({
      category: KafkaErrorCategory.NON_RETRYABLE_BUSINESS,
      isRetryable: false,
      statusCode: 404,
      message: 'Reading to update not found',
    });
  });

  it('classifies ValidationDomainException as non-retryable 400 business error', () => {
    const result = classifier.classify(
      new ValidationDomainException('Missing required fields'),
    );

    expect(result).toEqual({
      category: KafkaErrorCategory.NON_RETRYABLE_BUSINESS,
      isRetryable: false,
      statusCode: 400,
      message: 'Missing required fields',
    });
  });

  it('classifies 4xx RpcException as non-retryable business error', () => {
    const result = classifier.classify(
      new RpcException({
        statusCode: 404,
        message: 'Reading to update not found',
      }),
    );

    expect(result.category).toBe(KafkaErrorCategory.NON_RETRYABLE_BUSINESS);
    expect(result.isRetryable).toBe(false);
    expect(result.statusCode).toBe(404);
  });

  it('classifies KafkaRetriableException as transient infrastructure error', () => {
    const result = classifier.classify(
      new KafkaRetriableException('Temporary outage'),
    );

    expect(result.category).toBe(KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE);
    expect(result.isRetryable).toBe(true);
    expect(result.statusCode).toBe(503);
  });

  it('classifies SQL Server downtime RpcException as transient infrastructure error', () => {
    const result = classifier.classify(
      new RpcException({
        statusCode: 500,
        message: 'SQL Server 2022 is down',
      }),
    );

    expect(result.category).toBe(KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE);
    expect(result.isRetryable).toBe(true);
    expect(result.statusCode).toBe(503);
  });

  it('classifies network error codes as transient infrastructure error', () => {
    const err = Object.assign(new Error('connect failed'), {
      code: 'ECONNREFUSED',
    });

    const result = classifier.classify(err);

    expect(result.category).toBe(KafkaErrorCategory.TRANSIENT_INFRASTRUCTURE);
    expect(result.isRetryable).toBe(true);
    expect(result.statusCode).toBe(503);
  });

  it('classifies unexpected programming errors as permanent (never infinite retry)', () => {
    const result = classifier.classify(
      new TypeError('Cannot read properties of undefined'),
    );

    expect(result.category).toBe(KafkaErrorCategory.UNEXPECTED_PERMANENT);
    expect(result.isRetryable).toBe(false);
    expect(result.statusCode).toBe(500);
  });
});

describe('BoundedRetryKafkaPolicy', () => {
  const classifier = new DefaultKafkaErrorClassifier();
  const baseMetadata = {
    originalTopic: 'epaa_database_legacy_topic',
    partition: 2,
    offset: '393',
    pattern: 'epaa-legacy.reading.update-special-current-reading',
    rawPayload: '{"pattern":"epaa-legacy.reading.update-special-current-reading"}',
  };

  it('does NOT retry non-retryable business errors, sends to DLQ, and resolves safely', async () => {
    const published: DeadLetterRecord[] = [];
    const dlq: IDeadLetterPublisher = {
      publish: jest.fn(async (record) => {
        published.push(record);
      }),
    };
    const sleep = jest.fn(async () => undefined);
    const policy = new BoundedRetryKafkaPolicy(classifier, dlq, {
      maxAttempts: 3,
      initialDelayMs: 100,
      sleep,
    });

    const operation = jest.fn(async () => {
      throw new ReadingNotFoundException('Reading to update not found');
    });

    const result = await policy.execute(operation, baseMetadata);

    expect(result.succeeded).toBe(false);
    expect(result.attempts).toBe(1);
    expect(result.classification?.statusCode).toBe(404);
    expect(operation).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(published).toHaveLength(1);
    expect(published[0].offset).toBe('393');
    expect(published[0].errorCategory).toBe(
      KafkaErrorCategory.NON_RETRYABLE_BUSINESS,
    );
  });

  it('retries transient errors with backoff + heartbeat and succeeds when recovered', async () => {
    const dlq: IDeadLetterPublisher = { publish: jest.fn(async () => undefined) };
    const sleep = jest.fn(async () => undefined);
    const heartbeat = jest.fn(async () => undefined);
    const policy = new BoundedRetryKafkaPolicy(classifier, dlq, {
      maxAttempts: 3,
      initialDelayMs: 100,
      sleep,
    });

    let calls = 0;
    const operation = jest.fn(async () => {
      calls++;
      if (calls < 2) {
        throw new RpcException({
          statusCode: 503,
          message: 'SQL Server 2022 is down',
        });
      }
    });

    const result = await policy.execute(operation, {
      ...baseMetadata,
      heartbeat,
    });

    expect(result).toEqual({ succeeded: true, attempts: 2 });
    expect(operation).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(100);
    expect(heartbeat).toHaveBeenCalledTimes(2);
    expect(dlq.publish).not.toHaveBeenCalled();
  });

  it('stops retrying after maxAttempts on persistent transient error, publishes DLQ, and never throws', async () => {
    const dlq: IDeadLetterPublisher = { publish: jest.fn(async () => undefined) };
    const sleep = jest.fn(async () => undefined);
    const policy = new BoundedRetryKafkaPolicy(classifier, dlq, {
      maxAttempts: 3,
      initialDelayMs: 100,
      maxDelayMs: 500,
      sleep,
    });

    const operation = jest.fn(async () => {
      throw new KafkaRetriableException('DB unavailable');
    });

    const result = await policy.execute(operation, baseMetadata);

    expect(result.succeeded).toBe(false);
    expect(result.attempts).toBe(3);
    expect(operation).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenNthCalledWith(1, 100);
    expect(sleep).toHaveBeenNthCalledWith(2, 200);
    expect(dlq.publish).toHaveBeenCalledTimes(1);
  });

  it('never throws even when DLQ publisher fails', async () => {
    const failingDlq: IDeadLetterPublisher = {
      publish: jest.fn(async () => {
        throw new Error('DLQ storage unreachable');
      }),
    };
    const policy = new BoundedRetryKafkaPolicy(classifier, failingDlq, {
      maxAttempts: 1,
      sleep: async () => undefined,
    });

    const result = await policy.execute(
      async () => {
        throw new Error('Unexpected failure');
      },
      baseMetadata,
    );

    expect(result.succeeded).toBe(false);
    expect(result.attempts).toBe(1);
  });
});
