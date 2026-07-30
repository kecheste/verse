import { Global, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import appConfig, {
  jwtConfig,
  minioConfig,
  mongoConfig,
  redisConfig,
  smtpConfig,
} from './configuration';
import { validate } from './env.validation';

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, jwtConfig, mongoConfig, redisConfig, minioConfig, smtpConfig],
      validate,
      envFilePath: ['.env.local', '.env'],
    }),
  ],
})
export class AppConfigModule {}
