import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import crypto from 'node:crypto';
import { AppConfigModule } from './config/config.module';
import { MongodbModule } from './database/mongodb/mongodb.module';
import { RedisModule } from './database/redis/redis.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { JwtAuthGuard } from './common/guards/auth.guard';
import { TransactionHelper } from './common/utils/transaction.helper';

// Feature Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { WorkspacesModule } from './modules/workspaces/workspaces.module';
import { MembersModule } from './modules/members/members.module';
import { InvitationsModule } from './modules/invitations/invitations.module';
import { AlbumsModule } from './modules/albums/albums.module';
import { SongsModule } from './modules/songs/songs.module';
import { LyricsModule } from './modules/lyrics/lyrics.module';
import { CommentsModule } from './modules/comments/comments.module';
import { VersionsModule } from './modules/versions/versions.module';
import { StorageModule } from './modules/storage/storage.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { AudioModule } from './modules/audio/audio.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { HealthModule } from './modules/health/health.module';
import { QueuesModule } from './queues/queues.module';
import { RealtimeModule } from './websocket/realtime.module';
import { YjsModule } from './yjs/yjs.module';
import { SplitSheetsModule } from './modules/split-sheets/split-sheets.module';
import { SongIntelligenceModule } from './modules/song-intelligence/song-intelligence.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'debug',
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
        genReqId: (req) =>
          (req.headers['x-request-id'] as string) ?? crypto.randomUUID(),
        customProps: (req) => ({
          correlationId:
            (req.headers['x-correlation-id'] as string) ??
            (req.headers['x-request-id'] as string),
        }),
      },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    MongodbModule,
    RedisModule,
    QueuesModule,
    RealtimeModule,
    YjsModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    MembersModule,
    InvitationsModule,
    AlbumsModule,
    SongsModule,
    LyricsModule,
    CommentsModule,
    VersionsModule,
    StorageModule,
    UploadsModule,
    AudioModule,
    TasksModule,
    NotificationsModule,
    HealthModule,
    SplitSheetsModule,
    SongIntelligenceModule,
  ],
  providers: [
    TransactionHelper,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
