import { useEffect, useState } from 'react'

import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
  Chip,
} from '@mui/material'

import SendIcon from '@mui/icons-material/Send'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'

import { useConversation } from '../../../features/get-conversation'
import { useSendMessage } from '../../../features/send-message'

interface ChatMessage {
  id: string
  role: 'USER' | 'ASSISTANT'
  content: string
  sources?: unknown[]
}

interface Source {
  fileName?: string
  content?: string
  similarity?: number
}

interface ChatPanelProps {
  conversationId: string | null
}

export function ChatPanel({ conversationId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [question, setQuestion] = useState('')
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useSendMessage()

  const {
    data: conversation,
    isLoading: isLoadingConversation,
    isError: isConversationError,
  } = useConversation(conversationId)

  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      return
    }

    if (conversation?.id === conversationId) {
      setMessages(
        conversation.messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          sources: message.sources ?? [],
        })),
      )
    }
  }, [conversationId, conversation])

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || !conversationId || sendMessage.isPending) {
      return
    }

    setError(null)
    setQuestion('')

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'USER',
      content: trimmedQuestion,
    }

    setMessages((previous) => [...previous, userMessage])

    try {
      const response = await sendMessage.mutateAsync({
        conversationId,
        question: trimmedQuestion,
      })

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'ASSISTANT',
        content: response.answer,
        sources: response.sources ?? [],
      }

      setMessages((previous) => [...previous, assistantMessage])
    } catch {
      setError('Não foi possível gerar uma resposta. Tente novamente.')
      setQuestion(trimmedQuestion)
    }
  }

  function renderSources(sources?: unknown[]) {
    if (!sources?.length) return null

    return (
      <Stack sx={{ gap: 1, mt: 2 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontWeight: 600 }}
        >
          Fontes utilizadas
        </Typography>

        {sources.map((item, index) => {
          if (!item || typeof item !== 'object') return null

          const source = item as Source

          return (
            <Paper
              key={index}
              variant="outlined"
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'background.default',
              }}
            >
              {source.fileName && (
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {source.fileName}
                </Typography>
              )}

              {typeof source.content === 'string' && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  {source.content}
                </Typography>
              )}

              {typeof source.similarity === 'number' && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 0.5 }}
                >
                  Relevância: {(source.similarity * 100).toFixed(1)}%
                </Typography>
              )}
            </Paper>
          )
        })}
      </Stack>
    )
  }

  if (!conversationId) {
    return (
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <Stack
          sx={{
            gap: 2,
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'primary.light',
              color: 'primary.main',
            }}
          >
            <AutoAwesomeOutlinedIcon fontSize="large" />
          </Avatar>

          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Converse com seus documentos
          </Typography>

          <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
            Selecione documentos na barra lateral e inicie uma conversa para
            fazer perguntas e encontrar informações nos seus arquivos.
          </Typography>
        </Stack>
      </Box>
    )
  }

  if (isLoadingConversation) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (isConversationError) {
    return (
      <Box sx={{ flex: 1, p: 3 }}>
        <Alert severity="error">Não foi possível carregar esta conversa.</Alert>
      </Box>
    )
  }

  const conversationDocuments = conversation?.documents ?? []

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
      }}
    >
      {/* Cabeçalho da conversa */}
      <Box
        sx={{
          px: { xs: 2, md: 4 },
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={{
            maxWidth: 850,
            width: '100%',
            mx: 'auto',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {conversation?.title || 'Nova conversa'}
          </Typography>

          <Stack
            direction="row"
            sx={{
              gap: 1,
              mt: 1,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Documentos:
            </Typography>

            {conversationDocuments.map(({ document }) => (
              <Chip
                key={document.id}
                icon={<DescriptionOutlinedIcon />}
                label={document.fileName}
                size="small"
                variant="outlined"
                sx={{ maxWidth: 240 }}
              />
            ))}
          </Stack>
        </Box>
      </Box>
      {/* Mensagens */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: { xs: 2, md: 4 },
          py: 3,
        }}
      >
        <Stack
          sx={{
            gap: 3,
            maxWidth: 850,
            width: '100%',
            mx: 'auto',
          }}
        >
          {messages.length === 0 && (
            <Stack
              sx={{
                gap: 1,
                alignItems: 'center',
                mt: 8,
                textAlign: 'center',
              }}
            >
              <AutoAwesomeOutlinedIcon
                sx={{ fontSize: 36, color: 'primary.main' }}
              />

              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Como posso ajudar?
              </Typography>

              <Typography color="text.secondary">
                Faça uma pergunta sobre os documentos desta conversa.
              </Typography>
            </Stack>
          )}

          {messages.map((message) => {
            const isUser = message.role === 'USER'

            return (
              <Stack
                key={message.id}
                direction="row"
                sx={{
                  gap: 1.5,
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  alignItems: 'flex-start',
                }}
              >
                {!isUser && (
                  <Avatar
                    sx={{
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      width: 34,
                      height: 34,
                    }}
                  >
                    <AutoAwesomeOutlinedIcon fontSize="small" />
                  </Avatar>
                )}

                <Box
                  sx={{
                    maxWidth: '80%',
                    minWidth: 0,
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: isUser ? 'primary.main' : 'background.paper',
                      color: isUser ? 'primary.contrastText' : 'text.primary',
                      border: isUser ? 'none' : '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {message.content}
                    </Typography>
                  </Paper>

                  {!isUser && renderSources(message.sources)}
                </Box>

                {isUser && (
                  <Avatar
                    sx={{
                      bgcolor: 'action.selected',
                      color: 'text.secondary',
                      width: 34,
                      height: 34,
                    }}
                  >
                    <PersonOutlineOutlinedIcon fontSize="small" />
                  </Avatar>
                )}
              </Stack>
            )
          })}

          {sendMessage.isPending && (
            <Stack
              direction="row"
              sx={{
                gap: 1.5,
                alignItems: 'center',
              }}
            >
              <Avatar
                sx={{
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  width: 34,
                  height: 34,
                }}
              >
                <AutoAwesomeOutlinedIcon fontSize="small" />
              </Avatar>

              <Typography color="text.secondary" variant="body2">
                Analisando documentos...
              </Typography>

              <CircularProgress size={16} />
            </Stack>
          )}

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </Box>

      {/* Campo de mensagem */}
      <Box
        sx={{
          px: { xs: 2, md: 4 },
          pb: 3,
          pt: 1,
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            maxWidth: 850,
            width: '100%',
            mx: 'auto',
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              display: 'flex',
              alignItems: 'flex-end',
              p: 1,
              borderRadius: 3,
              gap: 1,
            }}
          >
            <TextField
              fullWidth
              multiline
              maxRows={4}
              placeholder="Pergunte alguma coisa sobre seus documentos..."
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              disabled={sendMessage.isPending}
              variant="standard"
              slotProps={{
                input: {
                  disableUnderline: true,
                },
              }}
              sx={{ px: 1 }}
            />

            <IconButton
              type="submit"
              color="primary"
              disabled={!question.trim() || sendMessage.isPending}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '&.Mui-disabled': {
                  bgcolor: 'action.disabledBackground',
                },
              }}
            >
              <SendIcon />
            </IconButton>
          </Paper>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: 'block',
              textAlign: 'center',
              mt: 1,
            }}
          >
            As respostas são geradas com base nos documentos selecionados.
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
