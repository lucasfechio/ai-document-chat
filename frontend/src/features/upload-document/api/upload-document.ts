import { api } from '../../../shared/api/base'
import type { Document } from '../../../entities/document'

export async function uploadDocument(file: File): Promise<Document> {
  const formData = new FormData()

  formData.append('file', file)

  const { data } = await api.post<Document>('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return data
}
