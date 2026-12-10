export type MessageRole = 'USER' | 'ASSISTANT'

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  sources?: unknown[]
  createdAt: string
}
