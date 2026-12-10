import { useState } from 'react'
import { Box, IconButton, Paper, TextField, Typography } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'

interface ChatPanelProps {
  conversationId: string | null
}

export function ChatPanel({ conversationId }: ChatPanelProps) {
  const [question, setQuestion] = useState('')

  const hasActiveConversation = Boolean(conversationId)

  function handleSubmit() {
    if (!question.trim() || !conversationId) return

    setQuestion('')
  }

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        minWidth: 0,
        p: 3,
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!hasActiveConversation ? (
          <>
            <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
              Converse com seus documentos
            </Typography>

            <Typography color="text.secondary">
              Selecione seus documentos na barra lateral e inicie uma conversa.
            </Typography>
          </>
        ) : (
          <>
            <Typography variant="h5" sx={{ fontWeight: 700 }} gutterBottom>
              Conversa iniciada!
            </Typography>

            <Typography color="text.secondary">
              Faça uma pergunta sobre os documentos selecionados.
            </Typography>
          </>
        )}
      </Box>

      {hasActiveConversation && (
        <Box sx={{ width: '100%', maxWidth: 800, mx: 'auto' }}>
          <Paper
            variant="outlined"
            sx={{
              display: 'flex',
              alignItems: 'center',
              p: 1,
              borderRadius: 3,
            }}
          >
            <TextField
              fullWidth
              multiline
              maxRows={4}
              placeholder="Pergunte alguma coisa sobre seus documentos..."
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSubmit()
                }
              }}
              variant="standard"
              slotProps={{
                input: {
                  disableUnderline: true,
                },
              }}
              sx={{ px: 2 }}
            />

            <IconButton
              color="primary"
              disabled={!question.trim()}
              onClick={handleSubmit}
            >
              <SendIcon />
            </IconButton>
          </Paper>
        </Box>
      )}
    </Box>
  )
}
