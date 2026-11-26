import { Injectable } from '@nestjs/common';

interface TextChunk {
  content: string;
  chunkIndex: number;
}

@Injectable()
export class ChunkingService {
  private readonly chunkSize = 1000;
  private readonly overlap = 200;

  split(text: string): TextChunk[] {
    const normalizedText = text
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .trim();

    if (!normalizedText) {
      return [];
    }

    const chunks: TextChunk[] = [];

    let start = 0;
    let chunkIndex = 0;

    while (start < normalizedText.length) {
      let end = Math.min(start + this.chunkSize, normalizedText.length);

      // Tenta terminar em uma quebra de linha ou espaço
      if (end < normalizedText.length) {
        const lastBreak = normalizedText.lastIndexOf('\n', end);

        const lastSpace = normalizedText.lastIndexOf(' ', end);

        const breakPosition = Math.max(lastBreak, lastSpace);

        if (breakPosition > start) {
          end = breakPosition;
        }
      }

      const content = normalizedText.slice(start, end).trim();

      if (content) {
        chunks.push({
          content,
          chunkIndex,
        });

        chunkIndex++;
      }

      if (end >= normalizedText.length) {
        break;
      }

      start = Math.max(end - this.overlap, start + 1);
    }

    return chunks;
  }
}
