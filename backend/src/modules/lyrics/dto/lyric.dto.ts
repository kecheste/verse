import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class LyricSectionDto {
  @ApiProperty({ example: 'sec-1' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'Verse 1' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Verse' })
  @IsString()
  type: string;
}

export class UpdateLyricDto {
  @ApiPropertyOptional({ example: '[Chorus]\nStanding in the starlight...' })
  @IsOptional()
  @IsString()
  plainText?: string;

  @ApiPropertyOptional({ example: { type: 'doc', content: [] } })
  @IsOptional()
  @IsObject()
  content?: Record<string, any>;

  @ApiPropertyOptional({ type: [LyricSectionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LyricSectionDto)
  sections?: LyricSectionDto[];
}
