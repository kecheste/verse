import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateVersionDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsMongoId()
  @IsNotEmpty()
  songId: string;

  @ApiProperty({ example: 'v1.2 - Bridge Vocal Rework' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  versionName: string;

  @ApiPropertyOptional({ example: 'Updated lyrics in bridge section and transposed key to D Major' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  changelog?: string;
}
