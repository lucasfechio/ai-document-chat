import { useState } from 'react'

import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'

import type { Document } from '../../../entities/document'
import { DocumentUpload } from '../../../features/upload-document'

export function AppSidebar() {
  const [documents, setDocuments] = useState<Document[]>([])

  function handleDocumentUpload(document: Document) {
    setDocuments((current) => [...current, document])
  }

  return (
    <Box
      sx={{
        width: 280,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid #E5E7EB',
        p: 2,
      }}
    >
      <Box sx={{ p: 1, mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          AI Document Chat
        </Typography>
      </Box>

      <DocumentUpload onSuccess={handleDocumentUpload} />

      <Box sx={{ mt: 4 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontWeight: 600 }}
        >
          DOCUMENTOS
        </Typography>

        <List disablePadding sx={{ mt: 1 }}>
          {documents.map((document) => (
            <ListItemButton key={document.id} sx={{ borderRadius: 2 }}>
              <ListItemText
                primary={document.fileName}
                secondary={`${document.totalPages} páginas`}
                slotProps={{
                  primary: {
                    noWrap: true,
                  },
                }}
              />
            </ListItemButton>
          ))}

          {!documents.length && (
            <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
              Nenhum documento enviado.
            </Typography>
          )}
        </List>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontWeight: 600 }}
        >
          HISTÓRICO
        </Typography>
      </Box>

      <Box sx={{ mt: 'auto' }}>
        <Divider />

        <Box sx={{ pt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Assistente inteligente de documentos
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
