import { Box } from '@mui/material'
import type { ReactNode } from 'react'

import { AppSidebar } from '../../app-sidebar'

interface ChatLayoutProps {
  children: ReactNode
  activeConversationId: string | null
  onConversationCreated: (conversationId: string) => void
}

export function ChatLayout({
  children,
  activeConversationId,
  onConversationCreated,
}: ChatLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppSidebar
        activeConversationId={activeConversationId}
        onConversationCreated={onConversationCreated}
      />

      {children}
    </Box>
  )
}
