import { Box } from '@mui/material'
import type { ReactNode } from 'react'
import { AppSidebar } from '../../app-sidebar'

interface ChatLayoutProps {
  children: ReactNode
}

export function ChatLayout({ children }: ChatLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppSidebar />
      {children}
    </Box>
  )
}
