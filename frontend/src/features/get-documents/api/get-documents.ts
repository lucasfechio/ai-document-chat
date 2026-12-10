import { api } from '../../../shared/api/base'
import type { Document } from '../../../entities/document'

export async function getDocuments(): Promise<Document[]> {
  const { data } = await api.get<Document[]>('/documents')

  return data
}
