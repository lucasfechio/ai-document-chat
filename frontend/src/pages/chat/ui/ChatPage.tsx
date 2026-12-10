import { useState } from 'react'
import { ChatLayout } from '../../../widgets/chat-layout'
import { ChatPanel } from '../../../widgets/chat-panel'

export function ChatPage() {
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)

  return (
    <ChatLayout
      activeConversationId={activeConversationId}
      onConversationCreated={setActiveConversationId}
    >
      <ChatPanel conversationId={activeConversationId} />
    </ChatLayout>
  )
}
