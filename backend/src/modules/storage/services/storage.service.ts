import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

export const BUCKETS = {
  AUDIO: 'audio',
  IMAGES: 'images',
  ATTACHMENTS: 'attachments',
  EXPORTS: 'exports',
} as const;

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private minioClient: Minio.Client;

  constructor(private readonly configService: ConfigService) {
    const endPoint = this.configService.get<string>('storage.minioEndpoint') ?? 'localhost';
    const port = Number(this.configService.get<number>('storage.minioPort')) || 9000;
    const accessKey = this.configService.get<string>('storage.minioAccessKey') ?? 'minioadmin';
    const secretKey = this.configService.get<string>('storage.minioSecretKey') ?? 'minioadmin';

    this.minioClient = new Minio.Client({
      endPoint,
      port,
      useSSL: false,
      accessKey,
      secretKey,
    });
  }

  async onModuleInit() {
    await this.ensureBucketsExist();
  }

  private async ensureBucketsExist() {
    for (const bucket of Object.values(BUCKETS)) {
      try {
        const exists = await this.minioClient.bucketExists(bucket);
        if (!exists) {
          await this.minioClient.makeBucket(bucket, 'us-east-1');
          this.logger.log(`Created MinIO bucket: ${bucket}`);
        }
      } catch (err) {
        this.logger.warn(`MinIO connection check for bucket ${bucket} failed: ${err.message}`);
      }
    }
  }

  async getPresignedUploadUrl(bucket: string, objectName: string, expirySeconds = 3600): Promise<string> {
    return this.minioClient.presignedPutObject(bucket, objectName, expirySeconds);
  }

  async getPresignedDownloadUrl(bucket: string, objectName: string, expirySeconds = 3600): Promise<string> {
    return this.minioClient.presignedGetObject(bucket, objectName, expirySeconds);
  }

  async uploadFile(bucket: string, objectName: string, buffer: Buffer, mimeType: string) {
    return this.minioClient.putObject(bucket, objectName, buffer, buffer.length, {
      'Content-Type': mimeType,
    });
  }

  async deleteFile(bucket: string, objectName: string) {
    return this.minioClient.removeObject(bucket, objectName);
  }
}
