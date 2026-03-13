'use client'

import { useState } from 'react'
import { deleteNote } from '../actions'
import { Button } from '@/components/ui/button'

export default function DeleteNoteButton({ noteId }: { noteId: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return
    }

    setLoading(true)
    setError(null)

    const result = await deleteNote(noteId)

    if (result?.error) {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDelete}
        disabled={loading}
      >
        {loading ? 'Deleting...' : 'Delete'}
      </Button>
      {error && (
        <p className="text-xs text-destructive mt-1">{error}</p>
      )}
    </>
  )
}
