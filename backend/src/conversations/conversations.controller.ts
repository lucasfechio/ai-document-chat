import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ConversationsService } from './conversations.service';

@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  async create(
    @Body('documentIds') documentIds: string[],
    @Body('title') title?: string,
  ) {
    return this.conversationsService.create(documentIds, title);
  }

  @Get()
  async findAll() {
    return this.conversationsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.conversationsService.findOne(id);
  }
}
