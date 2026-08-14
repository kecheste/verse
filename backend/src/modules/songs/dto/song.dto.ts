import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEnum, IsInt, IsMongoId, IsObject, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { SongStatus } from '../schemas/song.schema';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateSongDto {
  @ApiProperty({ example: 'Starlight Symphony' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  title: string;

  @ApiPropertyOptional({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsOptional()
  @IsMongoId()
  albumId?: string;

  @ApiPropertyOptional({ enum: SongStatus, example: SongStatus.IN_PROGRESS })
  @IsOptional()
  @IsEnum(SongStatus)
  status?: SongStatus;

  @ApiPropertyOptional({ example: 'C Major' })
  @IsOptional()
  @IsString()
  key?: string;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(300)
  bpm?: number;

  @ApiPropertyOptional({ example: '4/4' })
  @IsOptional()
  @IsString()
  timeSignature?: string;

  @ApiPropertyOptional({ example: 'Pop Rock' })
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiPropertyOptional({ example: ['upbeat', 'acoustic', 'chorus-heavy'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coverImageUrl?: string;
}

export class UpdateSongDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsMongoId()
  albumId?: string;

  @ApiPropertyOptional({ enum: SongStatus })
  @IsOptional()
  @IsEnum(SongStatus)
  status?: SongStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  key?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  bpm?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  timeSignature?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coverImageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  musicalDocument?: Record<string, any>;
}

export class QuerySongsDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: SongStatus })
  @IsOptional()
  @IsEnum(SongStatus)
  status?: SongStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsMongoId()
  albumId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  genre?: string;
}
