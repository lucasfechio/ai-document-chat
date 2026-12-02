import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingsService } from './embeddings.service';

@Module({
  controllers: [DocumentsController],
  providers: [DocumentsService, ChunkingService, EmbeddingsService],
})
export class DocumentsModule {}
