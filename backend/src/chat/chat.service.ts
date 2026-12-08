import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { ConversationsService } from '../conversations/conversations.service';
import { RetrievalService } from '../documents/retrieval.service';

@Injectable()
export class ChatService {
  private readonly genAI: GoogleGenAI;

  private readonly model = 'gemini-3.5-flash-lite';

  constructor(
    private readonly retrievalService: RetrievalService,
    private readonly conversationsService: ConversationsService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.genAI = new GoogleGenAI({
      apiKey: this.configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
  }

  async ask(conversationId: string, question: string) {
    if (!conversationId || !question?.trim()) {
      throw new BadRequestException(
        'conversationId e question são obrigatórios.',
      );
    }

    // 1. Recuperar a conversa e seus documentos
    const conversation =
      await this.conversationsService.findOne(conversationId);

    const documents = conversation.documents
      .map((item) => item.document)
      .filter((document) => document.status === 'COMPLETED');

    if (!documents.length) {
      throw new BadRequestException(
        'A conversa não possui documentos processados.',
      );
    }

    // 2. Salvar a pergunta do usuário
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'USER',
        content: question.trim(),
      },
    });

    // 3. Buscar chunks em todos os documentos da conversa
    const searchResults = await Promise.all(
      documents.map(async (document) => {
        const chunks = await this.retrievalService.search(
          document.id,
          question,
          5,
        );

        return chunks.map((chunk) => ({
          ...chunk,
          documentId: document.id,
          fileName: document.fileName,
        }));
      }),
    );

    // 4. Selecionar os cinco chunks mais relevantes
    const chunks = searchResults
      .flat()
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    let answer: string;

    if (!chunks.length) {
      answer = 'Não encontrei informações relevantes nos documentos.';
    } else {
      // 5. Montar o contexto
      const context = chunks
        .map(
          (chunk, index) =>
            `[Trecho ${index + 1} - Documento: ${chunk.fileName}]\n${chunk.content}`,
        )
        .join('\n\n');

      const prompt = `
        Você é um assistente especializado em responder perguntas sobre documentos.

        Siga rigorosamente estas instruções:
        - Responda utilizando somente as informações presentes no contexto.
        - Não invente informações.
        - Se a resposta não estiver no contexto, informe que não encontrou essa informação nos documentos.
        - Responda em português brasileiro.
        - Seja claro e objetivo.

        CONTEXTO:
        ${context}

        PERGUNTA:
        ${question}
      `;

      // 6. Gerar resposta
      const response = await this.genAI.models.generateContent({
        model: this.model,
        contents: prompt,
      });

      answer = response.text || 'Não foi possível gerar uma resposta.';
    }

    // 7. Preparar fontes
    const sources = chunks.map((chunk) => ({
      documentId: chunk.documentId,
      fileName: chunk.fileName,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      similarity: chunk.similarity,
    }));

    // 8. Salvar resposta do assistente
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'ASSISTANT',
        content: answer,
        sources: sources as Prisma.InputJsonValue,
      },
    });

    // 9. Atualizar data da conversa
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return {
      answer,
      sources,
    };
  }
}
