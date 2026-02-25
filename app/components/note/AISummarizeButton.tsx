'use client'

import { useState, useTransition, useCallback } from 'react'
import { summarizeNotes } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'

export function AISummarizeButton() {
  const [showModal, setShowModal] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const closeModal = useCallback(() => {
    if (!isPending) {
      setShowModal(false)
      setSummary(null)
      setError(null)
    }
  }, [isPending])

  const handleClick = () => {
    setSummary(null)
    setError(null)
    setShowModal(true)
    startTransition(async () => {
      const result = await summarizeNotes()
      if (result.error) {
        setError(result.error)
        setSummary(null)
      } else {
        setSummary(result.summary ?? null)
        setError(null)
      }
    })
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={handleClick}
        disabled={isPending}
      >
        {isPending ? 'Summarizing...' : 'AI Summarize'}
      </Button>

      <Modal
        open={showModal}
        onClose={closeModal}
        titleId="ai-summary-title"
        contentClassName="max-w-lg max-h-[85vh] flex flex-col"
      >
        <Card className="w-full flex flex-col flex-1 min-h-0">
          <CardHeader className="flex-shrink-0">
            <CardTitle id="ai-summary-title" className="text-lg">
              AI Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col min-h-0 flex-1 overflow-hidden">
            {isPending && !summary && !error && (
              <p className="text-sm text-gray-500">Generating summary...</p>
            )}
            {error && (
              <p className="text-sm text-red-600 mb-4">{error}</p>
            )}
            {summary && (
              <div className="text-sm text-gray-700 overflow-y-auto max-h-[60vh] pr-2 whitespace-pre-wrap">
                {summary}
              </div>
            )}
            <div className="mt-4 flex-shrink-0">
              <Button variant="outline" onClick={closeModal} disabled={isPending}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </Modal>
    </>
  )
}
