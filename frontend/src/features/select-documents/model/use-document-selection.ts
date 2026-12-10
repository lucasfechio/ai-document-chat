import { useCallback, useState } from 'react'

export function useDocumentSelection() {
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([])

  const toggleDocument = useCallback((documentId: string) => {
    setSelectedDocumentIds((current) =>
      current.includes(documentId)
        ? current.filter((id) => id !== documentId)
        : [...current, documentId],
    )
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedDocumentIds([])
  }, [])

  const isSelected = useCallback(
    (documentId: string) => selectedDocumentIds.includes(documentId),
    [selectedDocumentIds],
  )

  return {
    selectedDocumentIds,
    toggleDocument,
    clearSelection,
    isSelected,
  }
}
