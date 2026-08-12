import { IsArray, IsMongoId, IsNumber, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ParticipantDto {
  @IsMongoId()
  userId: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  percentage: number;
}

export class UpdateSplitSheetDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantDto)
  participants: ParticipantDto[];
}
