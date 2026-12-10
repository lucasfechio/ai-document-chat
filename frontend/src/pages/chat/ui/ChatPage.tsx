import { useState } from 'react'
import { ChatLayout } from '../../../widgets/chat-layout'
import { ChatPanel } from '../../../widgets/chat-panel'

export function ChatPage() {
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)

  function handleConversationCreated(conversationId: string) {
    setActiveConversationId(conversationId)
  }

  function handleConversationSelected(conversationId: string) {
    setActiveConversationId(conversationId)
  }

  function handleNewConversation() {
    setActiveConversationId(null)
  }

  return (
    <ChatLayout
      activeConversationId={activeConversationId}
      onConversationCreated={handleConversationCreated}
      onConversationSelected={handleConversationSelected}
      onNewConversation={handleNewConversation}
    >
      <ChatPanel conversationId={activeConversationId} />
    </ChatLayout>
  )
}
