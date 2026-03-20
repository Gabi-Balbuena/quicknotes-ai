'use client'

import { FormEvent, useState, useTransition } from 'react'
import { createNote } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function CreateNoteButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const result = await createNote(formData)

      if (result?.error) {
        setError(result.error)
        return
      }

      setError(null)
      form.reset()
      setIsOpen(false)
    })
  }

  if (!isOpen) {
    return <Button onClick={() => setIsOpen(true)}>+ New Note</Button>
  }

  return (
    <div className="w-full max-w-xl rounded-lg border bg-white p-4 shadow-sm">
      <form className="space-y-3" onSubmit={onSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" placeholder="Note title" required />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="content">Content</Label>
          <Textarea id="content" name="content" placeholder="Write your note..." rows={5} />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Note'}
          </Button>
        </div>
      </form>
    </div>
  )
}
