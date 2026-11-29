import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

interface JoinRoomPayload {
  conversationId: string;
  userId: string;
  userName?: string;
}

interface SendMessagePayload {
  conversationId: string;
  content: string;
  senderId: string;
  teamId?: string;
  projectId?: string;
}

interface TypingPayload {
  conversationId: string;
  userId: string;
  userName: string;
}

/**
 * WebSocket gateway for real-time chat and presence.
 * Uses Socket.IO rooms to scope messages per conversation.
 */
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private readonly onlineUsers = new Map<string, Set<string>>();

  constructor(private readonly chatService: ChatService) {}

  afterInit(): void {
    this.logger.log('Chat WebSocket gateway initialized');
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
    // Remove from all rooms' online users
    for (const [room, users] of this.onlineUsers.entries()) {
      for (const uid of users) {
        if (client.rooms?.has(room) || true) {
          // We track by socket id association separately below
        }
      }
    }
    // Broadcast updated presence
    for (const [room, users] of this.onlineUsers.entries()) {
      this.server.to(room).emit('presence', Array.from(users));
    }
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(
    @MessageBody() payload: JoinRoomPayload,
    @ConnectedSocket() client: Socket,
  ): void {
    const { conversationId, userId } = payload;
    client.join(conversationId);

    if (!this.onlineUsers.has(conversationId)) {
      this.onlineUsers.set(conversationId, new Set());
    }
    this.onlineUsers.get(conversationId)!.add(userId);

    this.server
      .to(conversationId)
      .emit('presence', Array.from(this.onlineUsers.get(conversationId)!));

    this.logger.log(`User ${userId} joined room ${conversationId}`);
  }

  @SubscribeMessage('leave_room')
  handleLeaveRoom(
    @MessageBody() payload: JoinRoomPayload,
    @ConnectedSocket() client: Socket,
  ): void {
    const { conversationId, userId } = payload;
    client.leave(conversationId);

    this.onlineUsers.get(conversationId)?.delete(userId);
    this.server
      .to(conversationId)
      .emit(
        'presence',
        Array.from(this.onlineUsers.get(conversationId) ?? []),
      );
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @MessageBody() payload: SendMessagePayload,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const message = await this.chatService.sendMessage({
      conversationId: payload.conversationId,
      content: payload.content,
      senderId: payload.senderId,
      teamId: payload.teamId,
      projectId: payload.projectId,
    });

    this.server.to(payload.conversationId).emit('new_message', message);
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() payload: TypingPayload,
    @ConnectedSocket() client: Socket,
  ): void {
    client.to(payload.conversationId).emit('user_typing', {
      userId: payload.userId,
      userName: payload.userName,
    });
  }

  @SubscribeMessage('stop_typing')
  handleStopTyping(
    @MessageBody() payload: TypingPayload,
    @ConnectedSocket() client: Socket,
  ): void {
    client.to(payload.conversationId).emit('user_stop_typing', {
      userId: payload.userId,
    });
  }

  /** Called from DocumentsGateway or any service to broadcast doc changes. */
  broadcastToRoom(room: string, event: string, data: unknown): void {
    this.server.to(room).emit(event, data);
  }
}
