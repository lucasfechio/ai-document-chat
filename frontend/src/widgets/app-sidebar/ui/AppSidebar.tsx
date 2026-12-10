import {
  Alert,
  Box,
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

import { useDocuments } from '../../../features/get-documents'
import { DocumentUpload } from '../../../features/upload-document'

export function AppSidebar() {
  const { data: documents = [], isLoading, isError } = useDocuments()

  return (
    <Box
      component="aside"
      sx={{
        width: 280,
        minWidth: 280,
        height: '100%',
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

      {/* Documents */}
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
      </Box>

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
            {documents.map((document) => (
              <ListItemButton
                key={document.id}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <InsertDriveFileOutlinedIcon
                    fontSize="small"
                    color="action"
                  />
                </ListItemIcon>

                <ListItemText
                  primary={document.fileName}
                  secondary={`${document.chunks} chunks`}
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
          </List>
        )}
      </Box>

      <Divider />

      {/* Footer */}
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          AI Document Chat
        </Typography>
      </Box>
    </Box>
  )
}
