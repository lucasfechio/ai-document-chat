import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingsService } from './embeddings.service';
import { RetrievalService } from './retrieval.service';

@Module({
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    ChunkingService,
    EmbeddingsService,
    RetrievalService,
  ],
  exports: [RetrievalService],
})
export class DocumentsModule {}
