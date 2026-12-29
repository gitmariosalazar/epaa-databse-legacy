import {
  ServerKafka,
  CustomTransportStrategy,
  KafkaContext,
  KafkaHeaders,
} from '@nestjs/microservices';
import { EachMessagePayload, IHeaders, KafkaMessage } from 'kafkajs';
import { Logger } from '@nestjs/common';
import { IKafkaMessageExecutionPolicy } from './resilience/contracts/kafka-execution-policy.interface';
import { BoundedRetryKafkaPolicy } from './resilience/policies/bounded-retry-kafka.policy';
import { DefaultKafkaErrorClassifier } from './resilience/classifiers/default-kafka-error.classifier';
import { LoggingDeadLetterPublisher } from './resilience/publishers/logging-dead-letter.publisher';

interface PreparedKafkaRoute {
  readonly pattern: string;
  readonly rawPayload: string | null;
  readonly transformedValue: Buffer | null;
}

export class CustomServerKafka
  extends ServerKafka
  implements CustomTransportStrategy
{
  protected readonly logger = new Logger('CustomServerKafka');
  private readonly mainTopic: string;
  private readonly executionPolicy: IKafkaMessageExecutionPolicy;
  private bindEventsPatched = false;

  constructor(
    options: any,
    mainTopic: string,
    executionPolicy?: IKafkaMessageExecutionPolicy,
  ) {
    super(options);
    this.mainTopic = mainTopic;
    this.executionPolicy =
      executionPolicy ??
      new BoundedRetryKafkaPolicy(
        new DefaultKafkaErrorClassifier(),
        new LoggingDeadLetterPublisher(),
      );
  }

  public async listen(callback: (err?: unknown, ...args: unknown[]) => void) {
    if (!this.bindEventsPatched) {
      this.bindEventsPatched = true;
      const originalBindEvents = this.bindEvents.bind(this);
      this.bindEvents = async (consumer: any) => {
        await consumer.subscribe({
          topics: [this.mainTopic],
          fromBeginning: false,
        });
        await originalBindEvents(consumer);
      };
    }
    return super.listen(callback);
  }

  public async handleMessage(payload: EachMessagePayload): Promise<any> {
    const { message, topic, partition, heartbeat } = payload;
    const prepared = this.prepareRoute(payload);

    this.logger.log(`[Routing] Topic: ${topic}, Pattern: ${prepared.pattern}`);

    const originalHeaders = this.cloneHeaders(message.headers);

    const result = await this.executionPolicy.execute(
      async () => {
        const attemptPayload: EachMessagePayload = {
          ...payload,
          topic: prepared.pattern,
          message: {
            ...message,
            value: prepared.transformedValue
              ? Buffer.from(prepared.transformedValue)
              : null,
            headers: this.cloneHeaders(originalHeaders),
          } as KafkaMessage,
        };

        await super.handleMessage(attemptPayload);
      },
      {
        originalTopic: topic,
        partition,
        offset: message.offset,
        pattern: prepared.pattern,
        rawPayload: prepared.rawPayload,
        heartbeat,
      },
    );

    if (!result.succeeded && result.classification) {
      await this.trySendFallbackErrorReply(
        payload,
        prepared.pattern,
        originalHeaders,
        result.classification.statusCode,
        result.classification.message,
      );
    }
  }

  private prepareRoute(payload: EachMessagePayload): PreparedKafkaRoute {
    const { message, topic } = payload;
    const rawPayload = message.value ? message.value.toString() : null;
    let pattern = '';
    let transformedValue: Buffer | null = message.value
      ? Buffer.from(message.value)
      : null;

    try {
      if (rawPayload && rawPayload.startsWith('{')) {
        const parsed = JSON.parse(rawPayload);

        if (parsed && parsed.pattern) {
          // Caso 1: client.send() con inner routing pattern
          // Formato: { id, pattern:'main_topic', data:{ pattern:'real.handler', data:{...} } }
          if (
            parsed.id &&
            parsed.data &&
            typeof parsed.data === 'object' &&
            parsed.data.pattern
          ) {
            pattern = parsed.data.pattern;
            transformedValue = Buffer.from(
              JSON.stringify({
                id: parsed.id,
                pattern: parsed.data.pattern,
                data:
                  parsed.data.data !== undefined
                    ? parsed.data.data
                    : parsed.data,
              }),
            );
          }
          // Caso 2: kafkaProxy.send() / emit() con { pattern:'real.handler', data:{...} }
          else {
            pattern = parsed.pattern;
            const finalData = parsed.data;
            if (finalData !== null && finalData !== undefined) {
              const bufferData =
                typeof finalData === 'string'
                  ? finalData
                  : JSON.stringify(finalData);
              transformedValue = Buffer.from(bufferData);
            }
          }
        }
      }
    } catch (error) {
      this.logger.error(`[ParseError] ${error}`);
    }

    if (!pattern) {
      const key = message.key ? message.key.toString() : '';
      pattern = key && key !== topic ? key : topic;
    }

    return {
      pattern,
      rawPayload,
      transformedValue,
    };
  }

  private cloneHeaders(headers?: IHeaders): IHeaders {
    if (!headers) {
      return {};
    }

    const cloned: IHeaders = {};
    for (const [key, value] of Object.entries(headers)) {
      if (Buffer.isBuffer(value)) {
        cloned[key] = Buffer.from(value);
      } else if (Array.isArray(value)) {
        cloned[key] = value.map((item) =>
          Buffer.isBuffer(item) ? Buffer.from(item) : item,
        );
      } else {
        cloned[key] = value;
      }
    }
    return cloned;
  }

  private readHeaderString(
    headers: IHeaders,
    headerName: string,
  ): string | undefined {
    const raw = headers[headerName];
    if (raw === undefined || raw === null) {
      return undefined;
    }
    if (Buffer.isBuffer(raw)) {
      return raw.toString();
    }
    if (Array.isArray(raw)) {
      const first = raw[0];
      return Buffer.isBuffer(first) ? first.toString() : first;
    }
    return String(raw);
  }

  private async trySendFallbackErrorReply(
    payload: EachMessagePayload,
    pattern: string,
    headers: IHeaders,
    statusCode: number,
    message: string,
  ): Promise<void> {
    const correlationId = this.readHeaderString(
      headers,
      KafkaHeaders.CORRELATION_ID,
    );
    const replyTopic = this.readHeaderString(headers, KafkaHeaders.REPLY_TOPIC);
    const replyPartition = this.readHeaderString(
      headers,
      KafkaHeaders.REPLY_PARTITION,
    );

    if (!correlationId || !replyTopic || !this.producer || !this.consumer) {
      return;
    }

    try {
      const kafkaContext = new KafkaContext([
        payload.message as any,
        payload.partition,
        pattern,
        this.consumer,
        payload.heartbeat,
        this.producer,
      ]);

      await this.sendMessage(
        {
          id: correlationId,
          err: { statusCode, message },
          isDisposed: true,
        },
        replyTopic,
        replyPartition,
        correlationId,
        kafkaContext,
      );
    } catch (replyError) {
      this.logger.error(
        `[FallbackReplyError] Failed to send error reply for pattern "${pattern}": ${
          replyError instanceof Error ? replyError.message : String(replyError)
        }`,
      );
    }
  }
}
