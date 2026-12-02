import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class EmbeddingsService {
  private readonly genAI: GoogleGenAI;

  private readonly model = 'gemini-embedding-001';
  private readonly dimensions = 1536;
  private readonly batchSize = 50;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.genAI = new GoogleGenAI({
      apiKey: this.configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
  }

  async generateAndSave(documentId: string) {
    const chunks = await this.prisma.documentChunk.findMany({
      where: { documentId },
      orderBy: { chunkIndex: 'asc' },
      select: { id: true, content: true },
    });

    if (!chunks.length) {
      throw new Error('Document has no chunks');
    }

    for (let i = 0; i < chunks.length; i += this.batchSize) {
      const batch = chunks.slice(i, i + this.batchSize);

      const response = await this.genAI.models.embedContent({
        model: this.model,
        contents: batch.map((chunk) => chunk.content),
        config: {
          outputDimensionality: this.dimensions,
          taskType: 'RETRIEVAL_DOCUMENT',
        },
      });

      if (!response.embeddings || response.embeddings.length !== batch.length) {
        throw new Error('Invalid embeddings response from Gemini');
      }

      for (let index = 0; index < response.embeddings.length; index++) {
        const embedding = response.embeddings[index].values;
        const chunk = batch[index];

        if (!embedding || embedding.length !== this.dimensions) {
          throw new Error(`Invalid embedding for chunk ${chunk.id}`);
        }

        await this.prisma.$executeRaw`
          UPDATE "DocumentChunk"
          SET embedding = ${JSON.stringify(embedding)}::vector
          WHERE id = ${chunk.id}
        `;
      }
    }

    return {
      totalEmbeddings: chunks.length,
    };
  }
}
