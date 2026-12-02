import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { RetrievalService } from '../documents/retrieval.service';

@Injectable()
export class ChatService {
  private readonly genAI: GoogleGenAI;

  private readonly model = 'gemini-3.5-flash-lite';

  constructor(
    private readonly retrievalService: RetrievalService,
    private readonly configService: ConfigService,
  ) {
    this.genAI = new GoogleGenAI({
      apiKey: this.configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
  }

  async ask(documentId: string, question: string) {
    // 1. Recuperar os chunks mais relevantes
    const chunks = await this.retrievalService.search(documentId, question, 5);

    if (!chunks.length) {
      return {
        answer: 'Não encontrei informações relevantes no documento.',
        sources: [],
      };
    }

    // 2. Montar o contexto
    const context = chunks
      .map((chunk, index) => `[Trecho ${index + 1}]\n${chunk.content}`)
      .join('\n\n');

    // 3. Instruir o Gemini a responder usando o contexto
    const prompt = `
            Você é um assistente especializado em responder perguntas sobre documentos.

            Siga rigorosamente estas instruções:
            - Responda utilizando somente as informações presentes no contexto.
            - Não invente informações.
            - Se a resposta não estiver no contexto, informe que não encontrou essa informação no documento.
            - Responda em português brasileiro.
            - Seja claro e objetivo.

            CONTEXTO:
            ${context}

            PERGUNTA:
            ${question}
        `;

    // 4. Gerar resposta
    const response = await this.genAI.models.generateContent({
      model: this.model,
      contents: prompt,
    });

    return {
      answer: response.text || 'Não foi possível gerar uma resposta.',
      sources: chunks.map((chunk) => ({
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        similarity: chunk.similarity,
      })),
    };
  }
}
