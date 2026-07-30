import { plainToInstance, Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  validateSync,
} from 'class-validator';

export class EnvironmentVariables {
  @IsString()
  NODE_ENV: string = 'development';

  @Type(() => Number)
  @IsNumber()
  PORT: number = 3000;

  @IsString()
  API_PREFIX: string = 'api/v1';

  @IsString()
  APP_URL: string = 'http://localhost:3000';

  @IsString()
  FRONTEND_URL: string = 'http://localhost:5173';

  @IsString()
  @IsNotEmpty()
  MONGODB_URI: string;

  @IsString()
  REDIS_URL: string = 'redis://localhost:6379';

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_SECRET: string;

  @IsString()
  JWT_ACCESS_EXPIRES: string = '15m';

  @IsString()
  JWT_REFRESH_EXPIRES: string = '7d';

  @IsString()
  MINIO_ENDPOINT: string = 'localhost';

  @Type(() => Number)
  @IsNumber()
  MINIO_PORT: number = 9000;

  @IsString()
  MINIO_ACCESS_KEY: string = 'minioadmin';

  @IsString()
  MINIO_SECRET_KEY: string = 'minioadmin';

  @IsString()
  MINIO_BUCKET: string = 'verse';

  @IsString()
  SMTP_HOST: string = 'localhost';

  @Type(() => Number)
  @IsNumber()
  SMTP_PORT: number = 1025;

  @IsOptional()
  @IsString()
  SMTP_USER?: string;

  @IsOptional()
  @IsString()
  SMTP_PASSWORD?: string;

  @IsString()
  EMAIL_FROM: string = 'noreply@verse.local';

  @IsString()
  SWAGGER_ENABLED: string = 'true';

  @IsString()
  LOG_LEVEL: string = 'debug';

  @Type(() => Number)
  @IsNumber()
  SOCKET_PORT: number = 3001;
}

export function validate(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validated;
}
