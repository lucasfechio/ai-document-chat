export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface Document {
  id: string
  fileName: string
  status: DocumentStatus
  totalPages: number
  chunks: number
  extractedTextLength: number
}
