import { CustomServerKafka } from './shared/kafka/custom-server-kafka';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { environments } from './settings/environments/environments';
import * as morgan from 'morgan';
import { DatabaseAbstract } from './shared/connections/database/abstract/abstract.database';
import { DomainRpcExceptionFilter } from './shared/errors/filters/domain-rpc-exception.filter';
import { DomainHttpExceptionFilter } from './shared/errors/filters/domain-http-exception.filter';

async function bootstrap() {
  const logger: Logger = new Logger('Epaa-Database-Legacy-Main');

  process.on('unhandledRejection', (reason) => {
    logger.error(
      `Unhandled Promise Rejection: ${
        reason instanceof Error ? reason.message : String(reason)
      }`,
      reason instanceof Error ? reason.stack : undefined,
    );
  });

  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.useGlobalFilters(new DomainHttpExceptionFilter());

  app.use(morgan('dev'));

  const dbService = app.get(DatabaseAbstract);
  await dbService.connect();

  const microservice = app.connectMicroservice(
    {
      strategy: new CustomServerKafka(
        {
          client: {
            clientId: environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT_ID,
            brokers: [environments.KAFKA_BROKER_URL],
            retry: {
              retries: 15,
              initialRetryTime: 1000,
            },
          },
          consumer: {
            groupId: environments.EPAA_LEGACY_READINGS_KAFKA_GROUP_ID,
            allowAutoTopicCreation: true,
            sessionTimeout: 120000,
            heartbeatInterval: 3000,
            rebalanceTimeout: 180000,
            maxWaitTimeInMs: 5000,
          },
          run: {
            autoCommit: true,
            autoCommitInterval: 5000,
            autoCommitThreshold: 100,
          },
        },
        environments.KAFKA_TOPIC,
      ),
    },
    { inheritAppConfig: false, deferInitialization: true },
  );

  microservice.useGlobalFilters(new DomainRpcExceptionFilter());

  const port = environments.NODE_ENV === 'production' ? 3009 : 4009;
  await app.listen(port);
  logger.log(
    `🚀🎉 The Epaa Database Legacy microservice is running: http://localhost:${port}✅ (DATABASE_TYPE=${environments.DATABASE_TYPE}, KAFKA_TOPIC=${environments.KAFKA_TOPIC})`,
  );

  // Reintentar conexión a Kafka si el broker todavía está arrancando para no quedar "sordo" con /health 200
  let kafkaAttempt = 0;
  while (true) {
    kafkaAttempt += 1;
    try {
      await app.startAllMicroservices();
      logger.log(
        `✅ Nest Kafka microservice connected to topic=${environments.KAFKA_TOPIC} (attempt=${kafkaAttempt})`,
      );
      break;
    } catch (error: unknown) {
      const delayMs = Math.min(30000, kafkaAttempt * 5000);
      logger.error(
        `⚠️ Kafka startup failed (attempt=${kafkaAttempt}): ${
          error instanceof Error ? error.message : String(error)
        }. Retrying in ${delayMs / 1000}s...`,
      );
      await microservice.close().catch(() => undefined);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
bootstrap();
