import { Injectable } from '@nestjs/common';
import { DomainEventBus } from '../events/domain-event-bus.service';
import { ChatRepository, CreateMessageInput } from './chat.repository';

@Injectable()
export class ChatService {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async sendMessage(data: CreateMessageInput) {
    const message = await this.chatRepository.createMessage(data);

    await this.eventBus.publish({
      type: 'message.sent',
      actorId: data.senderId,
      entityType: 'Message',
      entityId: message.id,
      projectId: data.projectId,
      teamId: data.teamId,
      summary: `New message in conversation`,
      payload: {
        conversationId: data.conversationId,
        messageId: message.id,
        content: data.content.slice(0, 100),
      },
    });

    return message;
  }

  async getMessages(conversationId: string, limit?: number, before?: string) {
    const messages = await this.chatRepository.findMessages(
      conversationId,
      limit,
      before,
    );
    return messages.reverse();
  }
}
