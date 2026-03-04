'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import NoteCard from '@/components/notes/note-card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createNote, readNotes, summarizeNotes } from '@/lib/notes/http'
import type { Note } from '@/lib/notes/types'

interface NotesClientProps {
  userEmail: string | null
}

export default function NotesClient({ userEmail }: NotesClientProps) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [requestError, setRequestError] = useState<string | null>(null)

  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false)
  const [creatingNote, setCreatingNote] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryText, setSummaryText] = useState('')
  const [summaryError, setSummaryError] = useState<string | null>(null)

  const loadNotes = async () => {
    setRequestError(null)

    try {
      const data = await readNotes()
      setNotes(data)
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Failed to fetch notes')
    } finally {
      setLoadingNotes(false)
    }
  }

  useEffect(() => {
    void loadNotes()
  }, [])

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!newTitle.trim()) {
      setRequestError('Title is required')
      return
    }

    setCreatingNote(true)
    setRequestError(null)

    try {
      await createNote({ title: newTitle, content: newContent })
      setNewTitle('')
      setNewContent('')
      setIsCreateFormOpen(false)
      await loadNotes()
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Failed to create note')
    } finally {
      setCreatingNote(false)
    }
  }

  const handleNoteUpdated = (updatedNote: Note) => {
    setNotes((current) =>
      current.map((note) => (note.id === updatedNote.id ? updatedNote : note))
    )
  }

  const handleNoteDeleted = (deletedNoteId: string) => {
    setNotes((current) => current.filter((note) => note.id !== deletedNoteId))
  }

  const handleSummarize = async () => {
    setIsSummaryModalOpen(true)
    setIsSummarizing(true)
    setSummaryError(null)
    setSummaryText('')
    setRequestError(null)

    try {
      const summary = await summarizeNotes()
      setSummaryText(summary)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate summary'
      setSummaryError(message)
      setRequestError(message)
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="mb-4 text-sm text-gray-600">{userEmail}</p>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">My Notes</h2>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleSummarize} disabled={isSummarizing}>
            {isSummarizing ? 'Summarizing...' : 'AI Summarize'}
          </Button>
          <Button onClick={() => setIsCreateFormOpen((current) => !current)}>
            {isCreateFormOpen ? 'Cancel' : '+ New Note'}
          </Button>
        </div>
      </div>

      {requestError && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {requestError}
        </div>
      )}

      {isCreateFormOpen && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create note</CardTitle>
            <CardDescription>Add a title and content, then save.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <Input
                placeholder="Note title"
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                disabled={creatingNote}
              />
              <Textarea
                placeholder="Write your note..."
                value={newContent}
                onChange={(event) => setNewContent(event.target.value)}
                disabled={creatingNote}
              />
              <Button type="submit" disabled={creatingNote}>
                {creatingNote ? 'Saving...' : 'Save Note'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loadingNotes ? (
        <p className="text-gray-600">Loading notes...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onUpdated={handleNoteUpdated}
              onDeleted={handleNoteDeleted}
              onError={setRequestError}
            />
          ))}
        </div>
      )}

      {!loadingNotes && notes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No notes yet. Create your first note!</p>
          <Button onClick={() => setIsCreateFormOpen(true)}>+ Create Note</Button>
        </div>
      )}

      {isSummaryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setIsSummaryModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-lg bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-lg font-semibold text-gray-900">AI Notes Summary</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsSummaryModalOpen(false)}>
                Close
              </Button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto px-4 py-4">
              {isSummarizing && <p className="text-sm text-gray-600">Generating summary...</p>}
              {!isSummarizing && summaryError && (
                <p className="text-sm text-red-600">{summaryError}</p>
              )}
              {!isSummarizing && !summaryError && (
                <p className="whitespace-pre-wrap text-sm text-gray-800">{summaryText}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
