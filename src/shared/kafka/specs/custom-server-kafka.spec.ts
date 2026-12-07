import { KafkaHeaders, KafkaRetriableException, ServerKafka } from '@nestjs/microservices';
import { EachMessagePayload } from 'kafkajs';
import { CustomServerKafka } from '../custom-server-kafka';
import { BoundedRetryKafkaPolicy } from '../resilience/policies/bounded-retry-kafka.policy';
import { DefaultKafkaErrorClassifier } from '../resilience/classifiers/default-kafka-error.classifier';
import { IDeadLetterPublisher } from '../resilience/contracts/dead-letter-publisher.interface';
import { ReadingNotFoundException } from '../../../modules/readings/domain/exceptions/reading-not-found.exception';

function buildKafkaPayload(
  value: string,
  headers: Record<string, Buffer | string> = {},
): EachMessagePayload {
  return {
    topic: 'epaa_database_legacy_topic',
    partition: 2,
    message: {
      key: null,
      value: Buffer.from(value),
      timestamp: Date.now().toString(),
      attributes: 0,
      offset: '393',
      headers,
    },
    heartbeat: jest.fn(async () => undefined),
    pause: jest.fn(),
  } as unknown as EachMessagePayload;
}

describe('CustomServerKafka resilience', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('never rejects eachMessage when a fire-and-forget event throws ReadingNotFoundException', async () => {
    const dlq: IDeadLetterPublisher = { publish: jest.fn(async () => undefined) };
    const policy = new BoundedRetryKafkaPolicy(
      new DefaultKafkaErrorClassifier(),
      dlq,
      { maxAttempts: 3, sleep: async () => undefined },
    );
    const server = new CustomServerKafka(
      { client: { brokers: ['localhost:9092'] } },
      'epaa_database_legacy_topic',
      policy,
    );

    const superHandleSpy = jest
      .spyOn(ServerKafka.prototype, 'handleMessage')
      .mockRejectedValue(
        new ReadingNotFoundException('Reading to update not found'),
      );

    const payload = buildKafkaPayload(
      JSON.stringify({
        pattern: 'epaa-legacy.reading.update-special-current-reading',
        data: { params: { sector: 14, account: 293 }, request: {} },
      }),
    );

    await expect(server.handleMessage(payload)).resolves.toBeUndefined();
    expect(superHandleSpy).toHaveBeenCalledTimes(1);
    expect(dlq.publish).toHaveBeenCalledTimes(1);
  });

  it('passes a fresh cloned message buffer on transient retries', async () => {
    const dlq: IDeadLetterPublisher = { publish: jest.fn(async () => undefined) };
    const policy = new BoundedRetryKafkaPolicy(
      new DefaultKafkaErrorClassifier(),
      dlq,
      { maxAttempts: 3, sleep: async () => undefined },
    );
    const server = new CustomServerKafka(
      { client: { brokers: ['localhost:9092'] } },
      'epaa_database_legacy_topic',
      policy,
    );

    const seenValues: string[] = [];
    jest
      .spyOn(ServerKafka.prototype, 'handleMessage')
      .mockImplementation(async (attemptPayload: EachMessagePayload) => {
        seenValues.push(
          Buffer.isBuffer(attemptPayload.message.value)
            ? attemptPayload.message.value.toString()
            : String(attemptPayload.message.value),
        );
        // Simulate KafkaParser mutating message.value in-place
        (attemptPayload.message as any).value = { mutated: true };
        if (seenValues.length === 1) {
          throw new KafkaRetriableException('SQL Server 2022 is down');
        }
      });

    const payload = buildKafkaPayload(
      JSON.stringify({
        pattern: 'epaa-legacy.reading.create-reading-legacy',
        data: { cadastralKey: '14-293' },
      }),
    );

    await expect(server.handleMessage(payload)).resolves.toBeUndefined();
    expect(seenValues).toEqual([
      '{"cadastralKey":"14-293"}',
      '{"cadastralKey":"14-293"}',
    ]);
    expect(dlq.publish).not.toHaveBeenCalled();
  });

  it('sends fallback error reply to replyTopic when a request-reply message exhausts retries', async () => {
    const dlq: IDeadLetterPublisher = { publish: jest.fn(async () => undefined) };
    const policy = new BoundedRetryKafkaPolicy(
      new DefaultKafkaErrorClassifier(),
      dlq,
      { maxAttempts: 2, sleep: async () => undefined },
    );
    const server = new CustomServerKafka(
      { client: { brokers: ['localhost:9092'] } },
      'epaa_database_legacy_topic',
      policy,
    );

    (server as any).producer = { send: jest.fn() };
    (server as any).consumer = {};

    jest
      .spyOn(ServerKafka.prototype, 'handleMessage')
      .mockRejectedValue(new KafkaRetriableException('DB unavailable'));
    const sendMessageSpy = jest
      .spyOn(server, 'sendMessage')
      .mockResolvedValue([] as any);

    const payload = buildKafkaPayload(
      JSON.stringify({
        id: 'corr-123',
        pattern: 'epaa_database_legacy_topic',
        data: {
          pattern: 'epaa-legacy.reading.update-current-reading',
          data: {},
        },
      }),
      {
        [KafkaHeaders.CORRELATION_ID]: Buffer.from('corr-123'),
        [KafkaHeaders.REPLY_TOPIC]: Buffer.from(
          'epaa_database_legacy_topic.reply',
        ),
        [KafkaHeaders.REPLY_PARTITION]: Buffer.from('0'),
      },
    );

    await expect(server.handleMessage(payload)).resolves.toBeUndefined();
    expect(sendMessageSpy).toHaveBeenCalledWith(
      {
        id: 'corr-123',
        err: { statusCode: 503, message: 'DB unavailable' },
        isDisposed: true,
      },
      'epaa_database_legacy_topic.reply',
      '0',
      'corr-123',
      expect.anything(),
    );
  });
});
