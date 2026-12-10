import { api } from '../../../shared/api/base'

export interface SendMessageRequest {
  conversationId: string
  question: string
}

export interface SendMessageResponse {
  answer: string
  sources: unknown[]
}

export async function sendMessage(
  payload: SendMessageRequest,
): Promise<SendMessageResponse> {
  const { data } = await api.post<SendMessageResponse>('/chat', payload)

  return data
}
