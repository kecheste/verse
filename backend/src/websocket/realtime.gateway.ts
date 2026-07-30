import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/realtime',
})
export class RealtimeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private activeUsers = new Map<
    string,
    { userId: string; workspaceId: string; songId?: string }
  >();

  handleConnection(client: Socket) {
    this.logger.log(`Socket Client Connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Socket Client Disconnected: ${client.id}`);
    const user = this.activeUsers.get(client.id);
    if (user && user.songId) {
      client
        .to(`song:${user.songId}`)
        .emit('Song Left', { userId: user.userId, songId: user.songId });
    }
    this.activeUsers.delete(client.id);
  }

  @SubscribeMessage('Song Joined')
  handleSongJoined(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { userId: string; workspaceId: string; songId: string },
  ) {
    this.activeUsers.set(client.id, data);
    client.join(`song:${data.songId}`);
    client.join(`workspace:${data.workspaceId}`);
    this.logger.log(`User ${data.userId} joined song room song:${data.songId}`);

    client.to(`song:${data.songId}`).emit('Song Joined', data);
    this.server.to(`song:${data.songId}`).emit('Presence Updated', {
      songId: data.songId,
      activeCount: this.getSongActiveUsers(data.songId).length,
    });
  }

  @SubscribeMessage('Song Left')
  handleSongLeft(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; songId: string },
  ) {
    client.leave(`song:${data.songId}`);
    client.to(`song:${data.songId}`).emit('Song Left', data);
  }

  @SubscribeMessage('Song Updated')
  handleSongUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string; payload: any },
  ) {
    client.to(`song:${data.songId}`).emit('Song Updated', data);
  }

  @SubscribeMessage('Cursor Updated')
  handleCursorUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      songId: string;
      userId: string;
      cursor: { line: number; ch: number };
    },
  ) {
    client.to(`song:${data.songId}`).emit('Cursor Updated', data);
  }

  @SubscribeMessage('Typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string; userId: string; isTyping: boolean },
  ) {
    client.to(`song:${data.songId}`).emit('Typing', data);
  }

  @SubscribeMessage('Comment Added')
  handleCommentAdded(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string; comment: any },
  ) {
    client.to(`song:${data.songId}`).emit('Comment Added', data);
  }

  @SubscribeMessage('Comment Updated')
  handleCommentUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { songId: string; comment: any },
  ) {
    client.to(`song:${data.songId}`).emit('Comment Updated', data);
  }

  @SubscribeMessage('Task Assigned')
  handleTaskAssigned(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { workspaceId: string; assigneeId: string; task: any },
  ) {
    this.server.to(`workspace:${data.workspaceId}`).emit('Task Assigned', data);
  }

  @SubscribeMessage('Workspace Updated')
  handleWorkspaceUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { workspaceId: string; payload: any },
  ) {
    client.to(`workspace:${data.workspaceId}`).emit('Workspace Updated', data);
  }

  // Server helper for broadcasting notifications
  sendNotification(recipientId: string, notification: any) {
    this.server.emit(`Notification:${recipientId}`, notification);
  }

  private getSongActiveUsers(songId: string) {
    return Array.from(this.activeUsers.values()).filter(
      (u) => u.songId === songId,
    );
  }
}
