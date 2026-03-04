import type { CreateNoteInput, Note, UpdateNoteInput } from './types'

interface ErrorResponse {
  error?: string
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ErrorResponse
    if (data.error) {
      return data.error
    }
  } catch (_) {}

  return `Request failed with status ${response.status}`
}

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  return response.json() as Promise<T>
}

export async function readNotes(): Promise<Note[]> {
  const response = await fetch('/api/notes', {
    method: 'GET',
    cache: 'no-store',
  })

  return parseJsonOrThrow<Note[]>(response)
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const response = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  return parseJsonOrThrow<Note>(response)
}

export async function updateNote(noteId: string, input: UpdateNoteInput): Promise<Note> {
  const response = await fetch(`/api/notes/${noteId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  return parseJsonOrThrow<Note>(response)
}

export async function deleteNote(noteId: string): Promise<void> {
  const response = await fetch(`/api/notes/${noteId}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }
}

interface SummaryResponse {
  summary: string
}

export async function summarizeNotes(): Promise<string> {
  const response = await fetch('/api/notes/summary', {
    method: 'POST',
  })

  const data = await parseJsonOrThrow<SummaryResponse>(response)
  return data.summary
}
