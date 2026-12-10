import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Alert, Button, CircularProgress, Stack } from '@mui/material'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import { useQueryClient } from '@tanstack/react-query'
import { DOCUMENTS_QUERY_KEY } from '../../get-documents'
import { uploadDocument } from '../api/upload-document'
import type { Document } from '../../../entities/document'

interface DocumentUploadProps {
  onSuccess?: (document: Document) => void
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

export function DocumentUpload({ onSuccess }: DocumentUploadProps) {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (document) => {
      queryClient.invalidateQueries({
        queryKey: DOCUMENTS_QUERY_KEY,
      })

      onSuccess?.(document)
    },
  })
  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    event.target.value = ''
    setValidationError(null)

    if (file.type !== 'application/pdf') {
      setValidationError('Selecione um arquivo PDF.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setValidationError('O arquivo deve ter no máximo 10 MB.')
      return
    }

    mutation.mutate(file)
  }

  return (
    <Stack spacing={1}>
      <Button
        fullWidth
        variant="outlined"
        component="label"
        startIcon={
          mutation.isPending ? (
            <CircularProgress size={18} />
          ) : (
            <UploadFileIcon />
          )
        }
        disabled={mutation.isPending}
      >
        {mutation.isPending ? 'Processando PDF...' : 'Adicionar documento'}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={handleFileChange}
        />
      </Button>

      {validationError && <Alert severity="warning">{validationError}</Alert>}

      {mutation.isError && (
        <Alert severity="error">Não foi possível enviar o documento.</Alert>
      )}

      {mutation.isSuccess && (
        <Alert severity="success">
          Documento enviado e processado com sucesso!
        </Alert>
      )}
    </Stack>
  )
}
