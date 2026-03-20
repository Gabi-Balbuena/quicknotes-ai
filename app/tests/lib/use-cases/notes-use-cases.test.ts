import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createNoteForUser,
  deleteNoteForUser,
  getNotesForUser,
  summarizeNotesForUser,
} from '@/lib/use-cases/notes'
import { NotesRepository } from '@/lib/repositories/notes-repository'

const mockCreate = vi.fn()
const mockGetByUserId = vi.fn()
const mockDeleteById = vi.fn()
const mockGetSummaryDataByUserId = vi.fn()

vi.mock('@/lib/repositories/notes-repository', () => ({
  NotesRepository: {
    create: (...args: unknown[]) => mockCreate(...args),
    getByUserId: (...args: unknown[]) => mockGetByUserId(...args),
    deleteById: (...args: unknown[]) => mockDeleteById(...args),
    getSummaryDataByUserId: (...args: unknown[]) => mockGetSummaryDataByUserId(...args),
  },
}))

const mockCreateCompletion = vi.fn()

vi.mock('openai', () => {
  return {
    default: vi.fn(() => ({
      chat: {
        completions: {
          create: (...args: unknown[]) => mockCreateCompletion(...args),
        },
      },
    })),
  }
})

function createSupabase(userId?: string) {
  return {
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: userId ? { id: userId } : null },
      })),
    },
  }
}

describe('notes use cases', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.OPENAI_API_KEY = 'test-key'
  })

  it('getNotesForUser returns unauthorized when no user', async () => {
    const supabase = createSupabase()
    const result = await getNotesForUser(supabase as never)
    expect(result).toEqual({ error: 'Unauthorized', data: [] })
  })

  it('getNotesForUser returns notes on success', async () => {
    const supabase = createSupabase('u1')
    mockGetByUserId.mockResolvedValue({ data: [{ id: 'n1' }], error: null })

    const result = await getNotesForUser(supabase as never)

    expect(mockGetByUserId).toHaveBeenCalledWith(supabase)
    expect(result).toEqual({ error: null, data: [{ id: 'n1' }] })
  })

  it('getNotesForUser returns empty data on repository error', async () => {
    const supabase = createSupabase('u1')
    mockGetByUserId.mockResolvedValue({ data: null, error: 'db failed' })

    const result = await getNotesForUser(supabase as never)
    expect(result).toEqual({ error: 'db failed', data: [] })
  })

  it('createNoteForUser validates auth and title', async () => {
    const unauth = await createNoteForUser(createSupabase() as never, { title: 'a' })
    expect(unauth).toEqual({ error: 'Unauthorized' })

    const invalid = await createNoteForUser(createSupabase('u1') as never, { title: '   ' })
    expect(invalid).toEqual({ error: 'Title is required' })
  })

  it('createNoteForUser calls repository with normalized payload', async () => {
    mockCreate.mockResolvedValue({ error: null })
    const supabase = createSupabase('u1')

    const result = await createNoteForUser(supabase as never, { title: '  Hello ', content: '  Body ' })

    expect(mockCreate).toHaveBeenCalledWith(supabase, {
      user_id: 'u1',
      title: 'Hello',
      content: 'Body',
    })
    expect(result).toEqual({ success: true })
  })

  it('deleteNoteForUser validates auth and note id', async () => {
    const unauth = await deleteNoteForUser(createSupabase() as never, 'n1')
    expect(unauth).toEqual({ error: 'Unauthorized' })

    const invalid = await deleteNoteForUser(createSupabase('u1') as never, '')
    expect(invalid).toEqual({ error: 'Note id is required' })
  })

  it('deleteNoteForUser calls repository', async () => {
    mockDeleteById.mockResolvedValue({ error: null })
    const supabase = createSupabase('u1')

    const result = await deleteNoteForUser(supabase as never, 'note-1')

    expect(mockDeleteById).toHaveBeenCalledWith(supabase, 'note-1')
    expect(result).toEqual({ success: true })
  })

  it('summarizeNotesForUser handles no notes and missing key', async () => {
    const unauth = await summarizeNotesForUser(createSupabase() as never)
    expect(unauth).toEqual({ error: 'Unauthorized' })

    const supabase = createSupabase('u1')
    mockGetSummaryDataByUserId.mockResolvedValue({ data: [], error: null })
    const empty = await summarizeNotesForUser(supabase as never)
    expect(empty).toEqual({ summary: 'No notes found to summarize yet.' })

    mockGetSummaryDataByUserId.mockResolvedValue({
      data: [{ title: 'A', content: 'B', created_at: '2024-01-01' }],
      error: null,
    })
    delete process.env.OPENAI_API_KEY
    const noKey = await summarizeNotesForUser(supabase as never)
    expect(noKey).toEqual({ error: 'OPENAI_API_KEY is not configured' })
  })

  it('summarizeNotesForUser returns summary from OpenAI', async () => {
    const supabase = createSupabase('u1')
    mockGetSummaryDataByUserId.mockResolvedValue({
      data: [{ title: 'A', content: 'B', created_at: '2024-01-01' }],
      error: null,
    })
    mockCreateCompletion.mockResolvedValue({
      choices: [{ message: { content: 'Summary result' } }],
    })

    const result = await summarizeNotesForUser(supabase as never)

    expect(mockCreateCompletion).toHaveBeenCalled()
    expect(result).toEqual({ summary: 'Summary result' })
  })

  it('summarizeNotesForUser returns error if OpenAI response has no content', async () => {
    const supabase = createSupabase('u1')
    mockGetSummaryDataByUserId.mockResolvedValue({
      data: [{ title: 'A', content: 'B', created_at: '2024-01-01' }],
      error: null,
    })
    mockCreateCompletion.mockResolvedValue({
      choices: [{ message: { content: '' } }],
    })

    const result = await summarizeNotesForUser(supabase as never)
    expect(result).toEqual({ error: 'Failed to generate summary' })
  })
})
