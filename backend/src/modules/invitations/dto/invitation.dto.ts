import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class CreateInvitationDto {
  @ApiProperty({ example: 'collaborator@verse.app' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ enum: Role, example: Role.Editor })
  @IsEnum(Role)
  role: Role;
}

export class AcceptInvitationDto {
  @ApiProperty({ example: 'a1b2c3d4e5f6...' })
  @IsString()
  @IsNotEmpty()
  token: string;
}
