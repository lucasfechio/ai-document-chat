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

import { useDocuments } from '../../../features/get-documents'
import { useDocumentSelection } from '../../../features/select-documents'
import { useCreateConversation } from '../../../features/create-conversation'
import { DocumentUpload } from '../../../features/upload-document'

interface AppSidebarProps {
  activeConversationId: string | null
  onConversationCreated: (conversationId: string) => void
}

export function AppSidebar({
  activeConversationId,
  onConversationCreated,
}: AppSidebarProps) {
  const { data: documents = [], isLoading, isError } = useDocuments()

  const { selectedDocumentIds, toggleDocument, clearSelection, isSelected } =
    useDocumentSelection()

  const createConversationMutation = useCreateConversation()

  const hasActiveConversation = Boolean(activeConversationId)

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
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1 }}>
        {isLoading && (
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

        {isError && (
          <Alert severity="error" sx={{ m: 1 }}>
            Não foi possível carregar os documentos.
          </Alert>
        )}

        {!isLoading && !isError && documents.length === 0 && (
          <Stack
            spacing={1}
            sx={{
              py: 4,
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

            <Typography variant="caption" color="text.secondary">
              Envie um PDF para começar.
            </Typography>
          </Stack>
        )}

        {!isLoading && !isError && documents.length > 0 && (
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
            : hasActiveConversation
              ? 'Nova conversa'
              : 'Iniciar conversa'}
        </Button>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: 'block',
            textAlign: 'center',
            mt: 1,
          }}
        >
          Selecione documentos para iniciar uma conversa.
        </Typography>
      </Box>
    </Box>
  )
}
