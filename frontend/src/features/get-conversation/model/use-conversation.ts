import { useQuery } from '@tanstack/react-query'
import { getConversation } from '../api/get-conversation'

export const conversationQueryKey = (conversationId: string) => [
  'conversations',
  conversationId,
]

export function useConversation(conversationId: string | null) {
  return useQuery({
    queryKey: conversationQueryKey(conversationId ?? ''),
    queryFn: () => getConversation(conversationId!),
    enabled: Boolean(conversationId),
  })
}
