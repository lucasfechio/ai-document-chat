import { useMutation } from '@tanstack/react-query'
import { createConversation } from '../api/create-conversation'

export function useCreateConversation() {
  return useMutation({
    mutationFn: createConversation,
  })
}
