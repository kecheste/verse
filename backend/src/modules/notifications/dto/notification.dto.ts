import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsMongoId,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsMongoId()
  @IsNotEmpty()
  recipientId: string;

  @ApiPropertyOptional({ example: '65f1a2b3c4d5e6f7a8b9c0d2' })
  @IsOptional()
  @IsMongoId()
  workspaceId?: string;

  @ApiProperty({ example: 'TASK_ASSIGNED' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'New Task Assigned' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'You were assigned to: Record vocal harmonies' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  payload?: Record<string, any>;
}
