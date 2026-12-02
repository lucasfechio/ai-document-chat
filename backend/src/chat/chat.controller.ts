import { Body, Controller, Post } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async ask(
    @Body('documentId') documentId: string,
    @Body('question') question: string,
  ) {
    return this.chatService.ask(documentId, question);
  }
}
