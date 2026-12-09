import { Box, IconButton, Paper, TextField, Typography } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'

export function ChatPanel() {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box sx={{ maxWidth: 700, width: '100%', textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
          Converse com seus documentos
        </Typography>

        <Typography color="text.secondary">
          Faça perguntas e encontre informações nos seus arquivos PDF.
        </Typography>

        <Paper
          elevation={0}
          sx={{
            mt: 5,
            p: 1,
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #E5E7EB',
            borderRadius: 3,
          }}
        >
          <TextField
            fullWidth
            placeholder="Faça uma pergunta sobre seus documentos..."
            variant="standard"
            multiline
            maxRows={4}
            slotProps={{
              input: {
                disableUnderline: true,
              },
            }}
          />

          <IconButton color="primary">
            <SendIcon />
          </IconButton>
        </Paper>
      </Box>
    </Box>
  )
}
