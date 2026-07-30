import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as Y from 'yjs';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../common/decorators/current-workspace.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';
import { Role } from '../../common/enums/role.enum';
import { YjsService } from '../services/yjs.service';
import { ObjectIdPipe } from '../../common/pipes/object-id.pipe';

@ApiTags('Offline Sync')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('songs/:songId/sync')
export class OfflineSyncController {
  constructor(private readonly yjsService: YjsService) {}

  @Post('vector')
  @ApiOperation({ summary: 'Exchange state vector for offline reconciliation' })
  async syncVector(
    @Param('songId', ObjectIdPipe) songId: string,
    @Body() body: { clientStateVectorBase64: string },
  ) {
    const doc = this.yjsService.getOrCreateDoc(songId);
    const clientVector = new Uint8Array(
      Buffer.from(body.clientStateVectorBase64, 'base64'),
    );

    const diff = Y.encodeStateAsUpdate(doc, clientVector);
    const serverVector = Y.encodeStateVector(doc);

    return {
      diffBase64: Buffer.from(diff).toString('base64'),
      serverStateVectorBase64: Buffer.from(serverVector).toString('base64'),
    };
  }

  @Post('push')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Push offline queued deltas to server' })
  async pushOfflineDeltas(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
    @CurrentUser('id') userId: string,
    @Body() body: { deltaBase64: string },
  ) {
    const updateArray = new Uint8Array(Buffer.from(body.deltaBase64, 'base64'));
    await this.yjsService.applyUpdate(songId, updateArray, workspaceId, userId);

    return { success: true };
  }
}
