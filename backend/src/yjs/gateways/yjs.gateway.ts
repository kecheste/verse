import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { YjsService } from '../services/yjs.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/yjs',
})
export class YjsGateway {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(YjsGateway.name);

  constructor(private readonly yjsService: YjsService) {}

  @SubscribeMessage('yjs-sync-step-1')
  handleSyncStep1(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string },
  ) {
    client.join(`yjs:${data.songId}`);
    const stateVector = this.yjsService.getStateVector(data.songId);
    return {
      event: 'yjs-sync-step-2',
      data: {
        songId: data.songId,
        stateVector: Buffer.from(stateVector).toString('base64'),
      },
    };
  }

  @SubscribeMessage('yjs-update')
  async handleYjsUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string; workspaceId: string; userId?: string; update: string },
  ) {
    const updateArray = new Uint8Array(Buffer.from(data.update, 'base64'));
    await this.yjsService.applyUpdate(data.songId, updateArray, data.workspaceId, data.userId);

    // Broadcast update to all other connected clients editing this song
    client.to(`yjs:${data.songId}`).emit('yjs-update', data);
  }
}
