import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class RetrievalService {
  private readonly genAI: GoogleGenAI;

  private readonly model = 'gemini-embedding-001';
  private readonly dimensions = 1536;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.genAI = new GoogleGenAI({
      apiKey: this.configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
  }

  async search(documentId: string, question: string, limit = 5) {
    // 1. Gerar embedding da pergunta
    const response = await this.genAI.models.embedContent({
      model: this.model,
      contents: question,
      config: {
        outputDimensionality: this.dimensions,
        taskType: 'RETRIEVAL_QUERY',
      },
    });

    const embedding = response.embeddings?.[0]?.values;

    if (!embedding || embedding.length !== this.dimensions) {
      throw new Error('Failed to generate question embedding');
    }

    // 2. Buscar chunks semanticamente semelhantes
    const vector = `[${embedding.join(',')}]`;

    const results = await this.prisma.$queryRaw<
      {
        id: string;
        content: string;
        chunkIndex: number;
        pageNumber: number | null;
        similarity: number;
      }[]
    >`
      SELECT
        id,
        content,
        "chunkIndex",
        "pageNumber",
        1 - (embedding <=> ${vector}::vector) AS similarity
      FROM "DocumentChunk"
      WHERE "documentId" = ${documentId}
        AND embedding IS NOT NULL
      ORDER BY embedding <=> ${vector}::vector
      LIMIT ${limit}
    `;

    return results;
  }
}
