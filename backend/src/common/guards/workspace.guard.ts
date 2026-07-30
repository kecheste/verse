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

@Injectable()
export class WorkspaceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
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

    // Membership validation will be added in Phase 2
    request.workspaceId = workspaceId;

    if (!request.user) {
      throw new ForbiddenException('Authentication required');
    }

    return true;
  }
}
