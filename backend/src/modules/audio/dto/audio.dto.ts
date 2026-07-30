import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateAudioDto {
  @ApiProperty({ example: 'Acoustic Guitar Hook Demo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @ApiPropertyOptional({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsOptional()
  @IsMongoId()
  songId?: string;

  @ApiProperty({ example: '1720000000-demo.mp3' })
  @IsString()
  @IsNotEmpty()
  objectName: string;

  @ApiProperty({ example: 'audio' })
  @IsString()
  @IsNotEmpty()
  bucket: string;

  @ApiProperty({ example: 'audio/mpeg' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: 4500000 })
  @IsInt()
  fileSize: number;

  @ApiPropertyOptional({ example: 145 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @ApiPropertyOptional({ example: ['acoustic', 'guitar', 'demo'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
