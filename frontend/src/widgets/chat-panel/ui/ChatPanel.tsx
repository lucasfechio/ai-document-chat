import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import SendIcon from '@mui/icons-material/Send'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined'

import { useSendMessage } from '../../../features/send-message'

interface ChatPanelProps {
  conversationId: string | null
}

interface ChatMessage {
  id: string
  role: 'USER' | 'ASSISTANT'
  content: string
  sources?: unknown[]
}

export function ChatPanel({ conversationId }: ChatPanelProps) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const sendMessageMutation = useSendMessage()

  const hasActiveConversation = Boolean(conversationId)

  useEffect(() => {
    setMessages([])
    setQuestion('')
  }, [conversationId])

  async function handleSubmit() {
    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || !conversationId || sendMessageMutation.isPending) {
      return
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'USER',
      content: trimmedQuestion,
    }

    setMessages((current) => [...current, userMessage])
    setQuestion('')

    try {
      const response = await sendMessageMutation.mutateAsync({
        conversationId,
        question: trimmedQuestion,
      })

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'ASSISTANT',
        content: response.answer,
        sources: response.sources,
      }

      setMessages((current) => [...current, assistantMessage])
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
    }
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
      {!hasActiveConversation ? (
        <Stack
          sx={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
            Converse com seus documentos
          </Typography>

          <Typography color="text.secondary">
            Selecione seus documentos na barra lateral e inicie uma conversa.
          </Typography>
        </Stack>
      ) : (
        <>
          {/* Messages */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              width: '100%',
              maxWidth: 800,
              mx: 'auto',
              pb: 3,
            }}
          >
            {messages.length === 0 && (
              <Stack
                sx={{
                  height: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <SmartToyOutlinedIcon
                  sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }}
                />

                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Como posso ajudar?
                </Typography>

                <Typography color="text.secondary">
                  Faça uma pergunta sobre os documentos selecionados.
                </Typography>
              </Stack>
            )}

            <Stack spacing={3}>
              {messages.map((message) => {
                const isUser = message.role === 'USER'

                return (
                  <Stack
                    key={message.id}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: 'flex-start',
                      justifyContent: isUser ? 'flex-end' : 'flex-start',
                    }}
                  >
                    {!isUser && (
                      <SmartToyOutlinedIcon color="primary" sx={{ mt: 1 }} />
                    )}

                    <Box sx={{ maxWidth: '85%' }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: isUser ? 'primary.main' : 'background.paper',
                          color: isUser
                            ? 'primary.contrastText'
                            : 'text.primary',
                          border: isUser ? 0 : 1,
                          borderColor: 'divider',
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{ whiteSpace: 'pre-wrap' }}
                        >
                          {message.content}
                        </Typography>
                      </Paper>

                      {!isUser && message.sources?.length ? (
                        <Box sx={{ mt: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 700 }}
                          >
                            Fontes utilizadas ({message.sources.length})
                          </Typography>

                          {message.sources.map((source, index) => {
                            const item = source as Record<string, unknown>

                            return (
                              <Paper
                                key={index}
                                variant="outlined"
                                sx={{ p: 1.5, mt: 1 }}
                              >
                                <Typography
                                  variant="caption"
                                  color="primary"
                                  sx={{ fontWeight: 700 }}
                                >
                                  {String(
                                    item.fileName ?? `Fonte ${index + 1}`,
                                  )}
                                </Typography>
                                {typeof item.content === 'string' && (
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 0.5 }}
                                  >
                                    {item.content}
                                  </Typography>
                                )}

                                {item.similarity !== undefined && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Similaridade:{' '}
                                    {(Number(item.similarity) * 100).toFixed(1)}
                                    %
                                  </Typography>
                                )}
                              </Paper>
                            )
                          })}
                        </Box>
                      ) : null}
                    </Box>

                    {isUser && <PersonOutlineIcon sx={{ mt: 1 }} />}
                  </Stack>
                )
              })}

              {sendMessageMutation.isPending && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <SmartToyOutlinedIcon color="primary" />

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <CircularProgress size={16} />
                    <Typography variant="body2" color="text.secondary">
                      Analisando documentos...
                    </Typography>
                  </Paper>
                </Stack>
              )}
            </Stack>
          </Box>

          {/* Error */}
          {sendMessageMutation.isError && (
            <Alert
              severity="error"
              sx={{ width: '100%', maxWidth: 800, mx: 'auto', mb: 2 }}
            >
              Não foi possível enviar sua mensagem. Tente novamente.
            </Alert>
          )}

          {/* Input */}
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
                disabled={!question.trim() || sendMessageMutation.isPending}
                onClick={handleSubmit}
              >
                <SendIcon />
              </IconButton>
            </Paper>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', textAlign: 'center', mt: 1 }}
            >
              A IA pode cometer erros. Confira as informações nos documentos.
            </Typography>
          </Box>
        </>
      )}
    </Box>
  )
}
