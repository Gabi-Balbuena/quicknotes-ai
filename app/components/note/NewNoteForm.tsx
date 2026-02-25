'use client'

import { useState, useTransition, useCallback } from 'react'
import { createNote } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'

type Props = {
  variant?: 'button' | 'empty'
}

export function NewNoteForm({ variant = 'button' }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const closeModal = useCallback(() => {
    if (!isPending) {
      setShowForm(false)
      setError(null)
    }
  }, [isPending])

  const handleSubmit = (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      const result = await createNote(formData)
      if (result?.error) {
        setError(result.error)
      } else {
        setShowForm(false)
      }
    })
  }

  return (
    <>
      <Button onClick={() => setShowForm(true)}>
        {variant === 'empty' ? '+ Create Note' : '+ New Note'}
      </Button>

      <Modal
        open={showForm}
        onClose={closeModal}
        titleId="new-note-title-label"
        contentClassName="max-w-md"
      >
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle id="new-note-title-label" className="text-lg">
              New Note
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-note-title">Title</Label>
                <Input
                  id="new-note-title"
                  name="title"
                  placeholder="Note title"
                  required
                  disabled={isPending}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-note-content">Content</Label>
                <Textarea
                  id="new-note-content"
                  name="content"
                  placeholder="Note content (optional)"
                  rows={4}
                  disabled={isPending}
                />
              </div>
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <div className="flex gap-2">
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Saving...' : 'Save'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={isPending}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Modal>
    </>
  )
}
