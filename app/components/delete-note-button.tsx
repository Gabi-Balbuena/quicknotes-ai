'use client'

import { useFormStatus } from 'react-dom'
import { deleteNote } from '@/app/actions'
import { Button } from '@/components/ui/button'

function DeleteSubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" variant="ghost" size="sm" disabled={pending}>
      {pending ? 'Deleting...' : 'Delete'}
    </Button>
  )
}

type DeleteNoteButtonProps = {
  noteId: string
}

export function DeleteNoteButton({ noteId }: DeleteNoteButtonProps) {
  return (
    <form action={deleteNote}>
      <input type="hidden" name="noteId" value={noteId} />
      <DeleteSubmitButton />
    </form>
  )
}
