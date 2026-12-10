import { useQuery } from '@tanstack/react-query'
import { getDocuments } from '../api/get-documents'

export const DOCUMENTS_QUERY_KEY = ['documents']

export function useDocuments() {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEY,
    queryFn: getDocuments,
  })
}
