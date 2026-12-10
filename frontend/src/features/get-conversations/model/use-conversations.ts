import { useQuery } from '@tanstack/react-query'
import { getConversations } from '../api/get-conversations'

export const CONVERSATIONS_QUERY_KEY = ['conversations']

export function useConversations() {
  return useQuery({
    queryKey: CONVERSATIONS_QUERY_KEY,
    queryFn: getConversations,
  })
}
