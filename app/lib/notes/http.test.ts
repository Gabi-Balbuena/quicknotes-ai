import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { createNote, deleteNote, readNotes, summarizeNotes, updateNote } from './http'
import type { Note } from './types'

const originalFetch = globalThis.fetch

const sampleNote: Note = {
  id: '7e97fbb8-cff3-4307-b926-a3f1b6d413f5',
  user_id: '8e5fbb8d-bf70-4dd0-ac76-c056ba2e58d2',
  title: 'Sample note',
  content: 'Example content',
  created_at: '2026-03-04T12:00:00.000Z',
  updated_at: '2026-03-04T12:00:00.000Z',
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

function setMockFetch(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> | Response
) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
    handler(input, init)) as typeof fetch
}

function getUrl(input: RequestInfo | URL): string {
  return typeof input === 'string' ? input : input.toString()
}

test('readNotes performs GET /api/notes', async () => {
  setMockFetch((input, init) => {
    assert.equal(getUrl(input), '/api/notes')
    assert.equal(init?.method, 'GET')
    return new Response(JSON.stringify([sampleNote]), { status: 200 })
  })

  const notes = await readNotes()

  assert.equal(notes.length, 1)
  assert.equal(notes[0].id, sampleNote.id)
})

test('createNote performs POST /api/notes with payload', async () => {
  const payload = { title: 'New note', content: 'Content' }

  setMockFetch((input, init) => {
    assert.equal(getUrl(input), '/api/notes')
    assert.equal(init?.method, 'POST')
    assert.equal(init?.body, JSON.stringify(payload))
    return new Response(
      JSON.stringify({
        ...sampleNote,
        title: payload.title,
        content: payload.content,
      }),
      { status: 201 }
    )
  })

  const note = await createNote(payload)

  assert.equal(note.title, payload.title)
  assert.equal(note.content, payload.content)
})

test('updateNote performs PATCH /api/notes/:id with payload', async () => {
  const noteId = sampleNote.id
  const payload = { title: 'Updated title', content: 'Updated content' }

  setMockFetch((input, init) => {
    assert.equal(getUrl(input), `/api/notes/${noteId}`)
    assert.equal(init?.method, 'PATCH')
    assert.equal(init?.body, JSON.stringify(payload))
    return new Response(
      JSON.stringify({
        ...sampleNote,
        title: payload.title,
        content: payload.content,
      }),
      { status: 200 }
    )
  })

  const note = await updateNote(noteId, payload)

  assert.equal(note.id, noteId)
  assert.equal(note.title, payload.title)
})

test('deleteNote performs DELETE /api/notes/:id', async () => {
  const noteId = sampleNote.id

  setMockFetch((input, init) => {
    assert.equal(getUrl(input), `/api/notes/${noteId}`)
    assert.equal(init?.method, 'DELETE')
    return new Response(null, { status: 204 })
  })

  await assert.doesNotReject(async () => {
    await deleteNote(noteId)
  })
})

test('summarizeNotes performs POST /api/notes/summary', async () => {
  const summary = 'Summary of your notes.'

  setMockFetch((input, init) => {
    assert.equal(getUrl(input), '/api/notes/summary')
    assert.equal(init?.method, 'POST')
    return new Response(JSON.stringify({ summary }), { status: 200 })
  })

  const result = await summarizeNotes()

  assert.equal(result, summary)
})
