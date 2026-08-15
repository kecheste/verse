import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import mongoose from 'mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        mongoose.set('toJSON', {
          virtuals: true,
          versionKey: false,
          transform: (doc, ret: any) => {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
          },
        });

        return {
          uri: configService.get<string>('mongo.uri'),
        };
      },
    }),
  ],
})
export class MongodbModule {}
