import { useMutation } from '@tanstack/react-query'
import { sendMessage } from '../api/send-message'

export function useSendMessage() {
  return useMutation({
    mutationFn: sendMessage,
  })
}
