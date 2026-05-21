import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LiveClassroomService } from './live-classroom.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/live-classroom',
})
export class LiveClassroomGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger(LiveClassroomGateway.name);
  private userSockets = new Map<string, Set<string>>();

  constructor(
    private service: LiveClassroomService,
    private jwtService: JwtService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.query?.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token as string);
      client.userId = payload.sub;

      if (!this.userSockets.has(payload.sub)) {
        this.userSockets.set(payload.sub, new Set());
      }
      this.userSockets.get(payload.sub)!.add(client.id);

      this.logger.log(`Client connected: ${client.id} (user: ${payload.sub})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      const sockets = this.userSockets.get(client.userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userSockets.delete(client.userId);
        }
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinSession')
  async handleJoinSession(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string },
  ) {
    if (!client.userId) return;

    try {
      const participant = await this.service.joinSession(data.sessionId, client.userId);
      client.join(`session:${data.sessionId}`);

      this.server.to(`session:${data.sessionId}`).emit('participantJoined', {
        participant,
        sessionId: data.sessionId,
      });

      const participants = await this.service.getParticipants(data.sessionId);
      client.emit('presenceUpdate', { sessionId: data.sessionId, participants });

      return { success: true, participant };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('leaveSession')
  async handleLeaveSession(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string },
  ) {
    if (!client.userId) return;

    await this.service.leaveSession(data.sessionId, client.userId);
    client.leave(`session:${data.sessionId}`);

    this.server.to(`session:${data.sessionId}`).emit('participantLeft', {
      userId: client.userId,
      sessionId: data.sessionId,
    });
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; content: string },
  ) {
    if (!client.userId) return;

    try {
      const message = await this.service.sendMessage(
        data.sessionId,
        client.userId,
        data.content,
      );

      this.server.to(`session:${data.sessionId}`).emit('newMessage', message);
      return { success: true, message };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('raiseHand')
  async handleRaiseHand(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; raised: boolean },
  ) {
    if (!client.userId) return;

    try {
      await this.service.raiseHand(data.sessionId, client.userId, data.raised);

      this.server.to(`session:${data.sessionId}`).emit('handRaised', {
        userId: client.userId,
        raised: data.raised,
        sessionId: data.sessionId,
      });

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('sendAnnouncement')
  async handleAnnouncement(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { sessionId: string; content: string },
  ) {
    if (!client.userId) return;

    try {
      const message = await this.service.sendMessage(
        data.sessionId,
        client.userId,
        data.content,
        'announcement',
      );

      this.server.to(`session:${data.sessionId}`).emit('announcement', message);
      return { success: true, message };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  notifySessionStarted(sessionId: string) {
    this.server.emit('sessionStarted', { sessionId });
  }

  notifySessionEnded(sessionId: string) {
    this.server.to(`session:${sessionId}`).emit('sessionEnded', { sessionId });
  }
}
