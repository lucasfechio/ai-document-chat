import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ConversationsService {
  private readonly developmentUserEmail = 'development@ai-document-chat.com';

  constructor(private readonly prisma: PrismaService) {}

  private async getDevelopmentUser() {
    return this.prisma.user.upsert({
      where: {
        email: this.developmentUserEmail,
      },
      update: {},
      create: {
        email: this.developmentUserEmail,
      },
    });
  }

  async create(documentIds: string[], title?: string) {
    const user = await this.getDevelopmentUser();

    // Verifica se todos os documentos pertencem ao usuário
    const documents = await this.prisma.document.findMany({
      where: {
        id: { in: documentIds },
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (documents.length !== new Set(documentIds).size) {
      throw new NotFoundException('One or more documents were not found');
    }

    return this.prisma.conversation.create({
      data: {
        userId: user.id,
        title,
        documents: {
          create: documentIds.map((documentId) => ({
            document: {
              connect: { id: documentId },
            },
          })),
        },
      },
      include: {
        documents: {
          include: {
            document: true,
          },
        },
      },
    });
  }

  async findAll() {
    const user = await this.getDevelopmentUser();

    return this.prisma.conversation.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        updatedAt: 'desc',
      },
      include: {
        documents: {
          include: {
            document: true,
          },
        },
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const user = await this.getDevelopmentUser();

    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        documents: {
          include: {
            document: true,
          },
        },
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return conversation;
  }
}
