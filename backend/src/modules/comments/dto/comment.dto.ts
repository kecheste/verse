import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsMongoId()
  @IsNotEmpty()
  songId: string;

  @ApiProperty({ example: 'Great vocal melody here! Maybe shift pitch up 1 octave.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;

  @ApiPropertyOptional({ example: 'sec-2' })
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  lineIndex?: number;

  @ApiPropertyOptional({ example: '65f1a2b3c4d5e6f7a8b9c0d9' })
  @IsOptional()
  @IsMongoId()
  parentId?: string;
}

export class UpdateCommentDto {
  @ApiProperty({ example: 'Updated comment feedback text' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;
}
