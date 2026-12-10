import { api } from '../../../shared/api/base'

export interface CreateConversationRequest {
  documentIds: string[]
  title?: string
}

export interface CreateConversationResponse {
  id: string
}

export async function createConversation(
  payload: CreateConversationRequest,
): Promise<CreateConversationResponse> {
  const { data } = await api.post<CreateConversationResponse>(
    '/conversations',
    payload,
  )

  return data
}
