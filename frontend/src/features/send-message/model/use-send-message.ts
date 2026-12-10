import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sendMessage } from '../api/send-message'
import { CONVERSATIONS_QUERY_KEY } from '../../get-conversations'
import { conversationQueryKey } from '../../get-conversation'

export function useSendMessage() {
  const queryClient = useQueryClient()

  async function invalidateQueries(conversationId: string) {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: conversationQueryKey(conversationId),
      }),
      queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_QUERY_KEY,
      }),
    ])
  }

  return useMutation({
    mutationFn: sendMessage,

    onSuccess: async (_, variables) => {
      await invalidateQueries(variables.conversationId)
    },

    onError: async (_, variables) => {
      await invalidateQueries(variables.conversationId)
    },
  })
}
