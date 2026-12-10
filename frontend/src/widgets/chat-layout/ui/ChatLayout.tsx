import { Box } from '@mui/material'
import type { ReactNode } from 'react'

import { AppSidebar } from '../../app-sidebar'

interface ChatLayoutProps {
  children: ReactNode
  activeConversationId: string | null
  onConversationCreated: (conversationId: string) => void
  onConversationSelected: (conversationId: string) => void
  onNewConversation: () => void
}

export function ChatLayout({
  children,
  activeConversationId,
  onConversationCreated,
  onConversationSelected,
  onNewConversation,
}: ChatLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppSidebar
        activeConversationId={activeConversationId}
        onConversationCreated={onConversationCreated}
        onConversationSelected={onConversationSelected}
        onNewConversation={onNewConversation}
      />

      {children}
    </Box>
  )
}
