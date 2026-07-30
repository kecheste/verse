import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty } from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class AddMemberDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsMongoId()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ enum: Role, example: Role.Editor })
  @IsEnum(Role)
  role: Role;
}

export class UpdateMemberRoleDto {
  @ApiProperty({ enum: Role, example: Role.Admin })
  @IsEnum(Role)
  role: Role;
}
