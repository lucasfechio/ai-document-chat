export interface ConversationDocument {
  id: string
  fileName: string
}

export interface Conversation {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
  documents: ConversationDocument[]
}
