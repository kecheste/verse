import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { WORKSPACE_HEADER } from '../constants';
import { isValidObjectId } from '../utils/mongo.helpers';
import { RequestWithUser } from '../interfaces/request-with-user.interface';
import { MembersRepository } from '../../modules/members/repositories/members.repository';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(private readonly membersRepo: MembersRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const workspaceId = request.headers[WORKSPACE_HEADER] as string | undefined;

    if (!workspaceId) {
      throw new BadRequestException(
        `Missing required header: ${WORKSPACE_HEADER}`,
      );
    }

    if (!isValidObjectId(workspaceId)) {
      throw new BadRequestException('Invalid workspace ID');
    }

    request.workspaceId = workspaceId;

    if (!request.user) {
      throw new ForbiddenException('Authentication required');
    }

    // Fetch the member from the workspace to get their role
    const member = await this.membersRepo.findMember(
      workspaceId,
      request.user.id,
    );
    if (!member) {
      throw new ForbiddenException('Not a member of this workspace');
    }

    // Attach role for RolesGuard
    (request.user as any).role = member.role;

    return true;
  }
}
