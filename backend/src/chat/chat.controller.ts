import { Body, Controller, Post } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async ask(
    @Body('conversationId') conversationId: string,
    @Body('question') question: string,
  ) {
    return this.chatService.ask(conversationId, question);
  }
}
