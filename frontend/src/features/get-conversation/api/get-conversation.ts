import { api } from '../../../shared/api/base'

export interface ConversationMessage {
  id: string
  conversationId: string
  role: 'USER' | 'ASSISTANT'
  content: string
  sources: unknown[] | null
  createdAt: string
}

export interface ConversationDocument {
  documentId: string
  document: {
    id: string
    fileName: string
    mimeType: string
    sizeBytes: number
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  }
}

export interface ConversationDetail {
  id: string
  userId: string
  title: string | null
  createdAt: string
  updatedAt: string
  documents: ConversationDocument[]
  messages: ConversationMessage[]
}

export async function getConversation(
  conversationId: string,
): Promise<ConversationDetail> {
  const { data } = await api.get<ConversationDetail>(
    `/conversations/${conversationId}`,
  )

  return data
}
