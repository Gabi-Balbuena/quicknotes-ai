'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function SummarizeButton() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState<string | null>(null)

  const handleSummarize = async () => {
    setLoading(true)
    setError(null)
    setSummary(null)

    try {
      const response = await fetch('/api/summarize', { method: 'POST' })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to generate summary')
        return
      }

      setSummary(data.summary)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Button variant="secondary" onClick={handleSummarize} disabled={loading}>
        {loading ? 'Summarizing...' : 'AI Summarize'}
      </Button>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
          {error}
        </div>
      )}

      {summary && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">AI Summary</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setSummary(null)}>
                Dismiss
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{summary}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
