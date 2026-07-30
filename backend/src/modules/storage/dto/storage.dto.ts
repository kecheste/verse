import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { BUCKETS } from '../services/storage.service';

export class PresignedUrlRequestDto {
  @ApiProperty({ enum: Object.values(BUCKETS), example: 'audio' })
  @IsIn(Object.values(BUCKETS))
  bucket: string;

  @ApiProperty({ example: 'demo-v1.mp3' })
  @IsString()
  @IsNotEmpty()
  fileName: string;
}
