'use client'

import { useState, useTransition } from 'react'
import { summarizeNotes } from '@/app/actions'
import { Button } from '@/components/ui/button'

export function AISummarizeButton() {
  const [isPending, startTransition] = useTransition()
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onSummarize = () => {
    startTransition(async () => {
      const result = await summarizeNotes()

      if (result?.error) {
        setError(result.error)
        return
      }

      setError(null)
      setSummary(result?.summary ?? 'No summary generated.')
    })
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button variant="secondary" onClick={onSummarize} disabled={isPending}>
        {isPending ? 'Summarizing...' : 'AI Summarize'}
      </Button>

      {error && (
        <div className="w-full max-w-xl rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {summary && (
        <div className="w-full max-w-xl rounded-md border bg-white p-3 text-sm text-gray-700 shadow-sm">
          <div className="mb-1 font-semibold text-gray-900">AI Summary</div>
          <p className="whitespace-pre-wrap">{summary}</p>
        </div>
      )}
    </div>
  )
}
