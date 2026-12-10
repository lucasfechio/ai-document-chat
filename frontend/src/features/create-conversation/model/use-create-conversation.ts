import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createConversation } from '../api/create-conversation'
import { CONVERSATIONS_QUERY_KEY } from '../../get-conversations'

export function useCreateConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_QUERY_KEY,
      })
    },
  })
}
