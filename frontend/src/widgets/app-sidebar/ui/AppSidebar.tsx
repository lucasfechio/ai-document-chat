import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'

import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined'
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined'
import AddIcon from '@mui/icons-material/Add'

import { useDocuments } from '../../../features/get-documents'
import { useDocumentSelection } from '../../../features/select-documents'
import { useCreateConversation } from '../../../features/create-conversation'
import { DocumentUpload } from '../../../features/upload-document'
import { useConversations } from '../../../features/get-conversations'

interface AppSidebarProps {
  activeConversationId: string | null
  onConversationCreated: (conversationId: string) => void
  onConversationSelected: (conversationId: string) => void
  onNewConversation: () => void
}

export function AppSidebar({
  activeConversationId,
  onConversationCreated,
  onConversationSelected,
  onNewConversation,
}: AppSidebarProps) {
  const {
    data: documents = [],
    isLoading: isLoadingDocuments,
    isError: isDocumentsError,
  } = useDocuments()

  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    isError: isConversationsError,
  } = useConversations()

  const { selectedDocumentIds, toggleDocument, clearSelection, isSelected } =
    useDocumentSelection()

  const createConversationMutation = useCreateConversation()

  function handleCreateConversation() {
    if (selectedDocumentIds.length === 0) return

    createConversationMutation.mutate(
      {
        documentIds: selectedDocumentIds,
      },
      {
        onSuccess: (conversation) => {
          clearSelection()
          onConversationCreated(conversation.id)
        },
      },
    )
  }

  return (
    <Box
      component="aside"
      sx={{
        width: 280,
        minWidth: 280,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        borderRight: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          AI Document Chat
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Converse com seus documentos usando IA.
        </Typography>
      </Box>

      <Divider />

      {/* New conversation */}
      <Box sx={{ p: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={onNewConversation}
        >
          Nova conversa
        </Button>
      </Box>

      <Divider />

      {/* Upload */}
      <Box sx={{ p: 2 }}>
        <DocumentUpload />
      </Box>

      <Divider />

      {/* Documents Header */}
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Meus documentos
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {documents.length}
          </Typography>
        </Stack>

        {selectedDocumentIds.length > 0 && (
          <Typography
            variant="caption"
            color="primary"
            sx={{ display: 'block', mt: 0.5 }}
          >
            {selectedDocumentIds.length} documento(s) selecionado(s)
          </Typography>
        )}
      </Box>

      {/* Documents List */}
      <Box
        sx={{
          flex: 1,
          minHeight: 100,
          overflowY: 'auto',
          px: 1,
        }}
      >
        {isLoadingDocuments && (
          <Stack
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              py: 4,
            }}
          >
            <CircularProgress size={24} />
          </Stack>
        )}

        {isDocumentsError && (
          <Alert severity="error" sx={{ m: 1 }}>
            Não foi possível carregar os documentos.
          </Alert>
        )}

        {!isLoadingDocuments && !isDocumentsError && documents.length === 0 && (
          <Stack
            spacing={1}
            sx={{
              py: 3,
              px: 2,
              textAlign: 'center',
              alignItems: 'center',
            }}
          >
            <DescriptionOutlinedIcon
              sx={{ fontSize: 36, color: 'text.disabled' }}
            />

            <Typography variant="body2" color="text.secondary">
              Nenhum documento encontrado.
            </Typography>
          </Stack>
        )}

        {!isLoadingDocuments && !isDocumentsError && documents.length > 0 && (
          <List disablePadding>
            {documents.map((document) => {
              const selected = isSelected(document.id)
              const disabled = document.status !== 'COMPLETED'

              return (
                <ListItemButton
                  key={document.id}
                  selected={selected}
                  disabled={disabled}
                  onClick={() => toggleDocument(document.id)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Checkbox
                      checked={selected}
                      size="small"
                      tabIndex={-1}
                      disableRipple
                      readOnly
                    />
                  </ListItemIcon>

                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <InsertDriveFileOutlinedIcon
                      fontSize="small"
                      color="action"
                    />
                  </ListItemIcon>

                  <ListItemText
                    primary={document.fileName}
                    secondary={
                      disabled ? document.status : `${document.chunks} chunks`
                    }
                    slotProps={{
                      primary: {
                        component: 'span',
                        variant: 'body2',
                        noWrap: true,
                      },
                      secondary: {
                        component: 'span',
                        variant: 'caption',
                      },
                    }}
                  />
                </ListItemButton>
              )
            })}
          </List>
        )}
      </Box>

      <Divider />

      {/* Conversations Header */}
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Histórico de conversas
        </Typography>
      </Box>

      {/* Conversations List */}
      <Box
        sx={{
          flex: 1,
          minHeight: 100,
          overflowY: 'auto',
          px: 1,
        }}
      >
        {isLoadingConversations && (
          <Stack
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              py: 3,
            }}
          >
            <CircularProgress size={20} />
          </Stack>
        )}

        {isConversationsError && (
          <Alert severity="error" sx={{ m: 1 }}>
            Não foi possível carregar o histórico.
          </Alert>
        )}

        {!isLoadingConversations &&
          !isConversationsError &&
          conversations.length === 0 && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ px: 2, py: 2 }}
            >
              Nenhuma conversa encontrada.
            </Typography>
          )}

        {!isLoadingConversations &&
          !isConversationsError &&
          conversations.map((conversation) => (
            <ListItemButton
              key={conversation.id}
              selected={activeConversationId === conversation.id}
              onClick={() => onConversationSelected(conversation.id)}
              sx={{
                borderRadius: 1,
                mb: 0.5,
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <ChatBubbleOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>

              <ListItemText
                primary={conversation.title || 'Nova conversa'}
                secondary={new Date(conversation.updatedAt).toLocaleDateString(
                  'pt-BR',
                )}
                slotProps={{
                  primary: {
                    component: 'span',
                    variant: 'body2',
                    noWrap: true,
                  },
                  secondary: {
                    component: 'span',
                    variant: 'caption',
                  },
                }}
              />
            </ListItemButton>
          ))}
      </Box>

      <Divider />

      {/* Footer */}
      <Box sx={{ p: 2 }}>
        {createConversationMutation.isError && (
          <Alert severity="error" sx={{ mb: 1 }}>
            Não foi possível criar a conversa.
          </Alert>
        )}

        <Button
          fullWidth
          variant="contained"
          startIcon={
            createConversationMutation.isPending ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <AddCommentOutlinedIcon />
            )
          }
          disabled={
            selectedDocumentIds.length === 0 ||
            createConversationMutation.isPending
          }
          onClick={handleCreateConversation}
        >
          {createConversationMutation.isPending
            ? 'Criando conversa...'
            : 'Iniciar conversa'}
        </Button>
      </Box>
    </Box>
  )
}
