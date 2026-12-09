import {
  Box,
  Button,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'

export function AppSidebar() {
  return (
    <Box
      sx={{
        width: 260,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid #E5E7EB',
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          AI Document Chat
        </Typography>
      </Box>

      <Box sx={{ px: 2 }}>
        <Button fullWidth variant="contained" startIcon={<AddIcon />}>
          Nova conversa
        </Button>
      </Box>

      <Box sx={{ px: 2, mt: 4 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          HISTÓRICO
        </Typography>

        <List disablePadding sx={{ mt: 1 }}>
          <ListItemButton sx={{ borderRadius: 2 }}>
            <ListItemText primary="Minhas conversas" />
          </ListItemButton>
        </List>
      </Box>

      <Box sx={{ mt: 'auto' }}>
        <Divider />
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            AI Document Chat
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Assistente inteligente de documentos
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
