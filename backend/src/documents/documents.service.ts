import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PDFParse } from 'pdf-parse';

import { PrismaService } from '../database/prisma.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingsService } from './embeddings.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chunkingService: ChunkingService,
    private readonly embeddingsService: EmbeddingsService,
  ) {}

  async upload(file: Express.Multer.File) {
    const fileHeader = file.buffer.subarray(0, 5).toString();

    if (fileHeader !== '%PDF-') {
      throw new BadRequestException('Invalid PDF file');
    }

    const uploadsDirectory = join(process.cwd(), 'uploads');

    await mkdir(uploadsDirectory, {
      recursive: true,
    });

    const storageKey = `${randomUUID()}.pdf`;

    const filePath = join(uploadsDirectory, storageKey);

    await writeFile(filePath, file.buffer);

    const parser = new PDFParse({
      data: file.buffer,
    });

    let extractedText: string;
    let totalPages: number;

    try {
      const result = await parser.getText();

      extractedText = result.text;
      totalPages = result.total;
    } finally {
      await parser.destroy();
    }

    if (!extractedText.trim()) {
      throw new BadRequestException('Could not extract text from PDF');
    }

    const user = await this.prisma.user.upsert({
      where: {
        email: 'development@ai-document-chat.com',
      },
      update: {},
      create: {
        email: 'development@ai-document-chat.com',
      },
    });

    const document = await this.prisma.document.create({
      data: {
        userId: user.id,
        fileName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        storageKey,
        status: 'PROCESSING',
      },
    });

    const chunks = this.chunkingService.split(extractedText);

    await this.prisma.documentChunk.createMany({
      data: chunks.map((chunk) => ({
        documentId: document.id,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
      })),
    });

    const embeddingResult = await this.embeddingsService.generateAndSave(
      document.id,
    );

    await this.prisma.document.update({
      where: {
        id: document.id,
      },
      data: {
        status: 'COMPLETED',
      },
    });

    return {
      id: document.id,
      fileName: document.fileName,
      status: 'COMPLETED',
      totalPages,
      chunks: chunks.length,
      extractedTextLength: extractedText.length,
    };
  }

  async findAll() {
    const user = await this.prisma.user.findUnique({
      where: {
        email: 'development@ai-document-chat.com',
      },
    });

    if (!user) {
      return [];
    }

    const documents = await this.prisma.document.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            chunks: true,
          },
        },
      },
    });

    return documents.map((document) => ({
      id: document.id,
      fileName: document.fileName,
      mimeType: document.mimeType,
      sizeBytes: document.sizeBytes,
      status: document.status,
      createdAt: document.createdAt,
      chunks: document._count.chunks,
    }));
  }
}
