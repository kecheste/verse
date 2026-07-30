import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { InvitationsService } from '../services/invitations.service';
import { CreateInvitationDto, AcceptInvitationDto } from '../dto/invitation.dto';

@ApiTags('Invitations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  @UseGuards(WorkspaceGuard, RolesGuard)
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Invite a new user to workspace' })
  async createInvitation(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateInvitationDto,
  ) {
    return this.invitationsService.createInvitation(workspaceId, userId, dto);
  }

  @Post('accept')
  @ApiOperation({ summary: 'Accept workspace invitation via token' })
  async acceptInvitation(
    @CurrentUser('id') userId: string,
    @Body() dto: AcceptInvitationDto,
  ) {
    return this.invitationsService.acceptInvitation(dto.token, userId);
  }
}
