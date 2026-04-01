import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisModule } from '@nestjs-modules/ioredis';
import { ChatModule } from './chat/chat.module';
import { HealthController } from './health.controller';
import configuration from './config/configuration';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    RedisModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'single',
        url: `redis://${config.get('redis.host')}:${config.get('redis.port')}`,
        options: {
          password: config.get('redis.password') || undefined,
          lazyConnect: true,
          // 连接失败不抛出异常，ChatService 内部已做降级处理
          enableOfflineQueue: false,
          retryStrategy: () => null,
        },
      }),
    }),
    ChatModule,
  ],
})
export class AppModule {}
