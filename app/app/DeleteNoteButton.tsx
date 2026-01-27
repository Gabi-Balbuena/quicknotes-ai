'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { deleteNote } from './actions'

interface DeleteNoteButtonProps {
  noteId: string
  noteTitle: string
}

export function DeleteNoteButton({ noteId, noteTitle }: DeleteNoteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    // Confirm before deleting
    const confirmed = window.confirm(
      `Are you sure you want to delete "${noteTitle}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setIsDeleting(true)

    try {
      const result = await deleteNote(noteId)

      if (result?.error) {
        alert(result.error)
        setIsDeleting(false)
      }
      // On success, the page will revalidate automatically
      // No need to reset isDeleting as component will unmount
    } catch (error) {
      alert('An error occurred while deleting the note')
      setIsDeleting(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={isDeleting}
    >
      {isDeleting ? 'Deleting...' : 'Delete'}
    </Button>
  )
}
