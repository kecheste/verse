import { IsOptional, IsString } from 'class-validator';

export class QueryAnalysisDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  severity?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  revision?: string;
}
