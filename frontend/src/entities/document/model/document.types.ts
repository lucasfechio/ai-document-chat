export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface Document {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  status: DocumentStatus
  createdAt: string
  chunks: number
}
