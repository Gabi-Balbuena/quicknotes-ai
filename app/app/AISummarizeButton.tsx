'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { summarizeNotes } from './actions'

export function AISummarizeButton() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [summary, setSummary] = useState<string>('')
  const [error, setError] = useState<string>('')

  async function handleSummarize() {
    setIsLoading(true)
    setError('')
    setSummary('')
    setOpen(true)

    try {
      const result = await summarizeNotes()

      if (result?.error) {
        setError(result.error)
      } else if (result?.summary) {
        setSummary(result.summary)
      }
    } catch (err) {
      setError('An unexpected error occurred while generating the summary')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={handleSummarize} disabled={isLoading}>
        {isLoading ? 'Generating...' : 'AI Summarize'}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>AI Summary of Your Notes</DialogTitle>
            <DialogDescription>
              An AI-generated overview of all your notes
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                <span className="ml-3 text-gray-600">Generating summary...</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            {summary && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {summary}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
