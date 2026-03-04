'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { deleteNote, updateNote } from '@/lib/notes/http'
import type { Note } from '@/lib/notes/types'

interface NoteCardProps {
  note: Note
  onUpdated: (note: Note) => void
  onDeleted: (noteId: string) => void
  onError: (message: string) => void
}

export default function NoteCard({
  note,
  onUpdated,
  onDeleted,
  onError,
}: NoteCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [editTitle, setEditTitle] = useState(note.title)
  const [editContent, setEditContent] = useState(note.content ?? '')

  useEffect(() => {
    if (!isEditing) {
      setEditTitle(note.title)
      setEditContent(note.content ?? '')
    }
  }, [note, isEditing])

  const startEdit = () => {
    setEditTitle(note.title)
    setEditContent(note.content ?? '')
    setIsEditing(true)
    onError('')
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setEditTitle(note.title)
    setEditContent(note.content ?? '')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!editTitle.trim()) {
      onError('Title is required')
      return
    }

    setIsUpdating(true)
    onError('')

    try {
      const updated = await updateNote(note.id, {
        title: editTitle,
        content: editContent,
      })
      setIsEditing(false)
      onUpdated(updated)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Failed to update note')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    onError('')

    try {
      await deleteNote(note.id)
      onDeleted(note.id)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Failed to delete note')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{note.title}</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={startEdit}
              disabled={isUpdating || isDeleting}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting || isUpdating}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
        <CardDescription>
          {new Date(note.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-3">
            <Input
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              disabled={isUpdating}
            />
            <Textarea
              value={editContent}
              onChange={(event) => setEditContent(event.target.value)}
              disabled={isUpdating}
            />
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" disabled={isUpdating}>
                {isUpdating ? 'Saving...' : 'Save'}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-gray-700 line-clamp-4">{note.content}</p>
        )}
      </CardContent>
    </Card>
  )
}
