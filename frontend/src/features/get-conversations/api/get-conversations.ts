import { api } from '../../../shared/api/base'
import type { Conversation } from '../../../entities/conversation'

export async function getConversations(): Promise<Conversation[]> {
  const { data } = await api.get<Conversation[]>('/conversations')

  return data
}
