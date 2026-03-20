import { describe, expect, it, vi } from 'vitest'
import { NotesRepository } from '@/lib/repositories/notes-repository'

function createQueryBuilder() {
  const state = {
    data: null as unknown,
    error: null as { message: string } | null,
  }

  const builder = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn(async () => ({ data: state.data, error: state.error })),
    insert: vi.fn(async () => ({ error: state.error })),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn(async () => ({ error: state.error })),
  }

  return { builder, state }
}

function createSupabaseMock(builder: ReturnType<typeof createQueryBuilder>['builder']) {
  return {
    from: vi.fn(() => builder),
  }
}

describe('NotesRepository', () => {
  it('getByUserId returns notes and calls expected query chain', async () => {
    const { builder, state } = createQueryBuilder()
    const notes = [{ id: '1', title: 'A', content: null, user_id: 'u1', created_at: '', updated_at: '' }]
    state.data = notes
    const supabase = createSupabaseMock(builder)

    const result = await NotesRepository.getByUserId(supabase as never)

    expect(supabase.from).toHaveBeenCalledWith('notes')
    expect(builder.select).toHaveBeenCalledWith('*')
    expect(builder.order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(result).toEqual({ data: notes, error: null })
  })

  it('getByUserId maps supabase error', async () => {
    const { builder, state } = createQueryBuilder()
    state.error = { message: 'db failed' }
    const supabase = createSupabaseMock(builder)

    const result = await NotesRepository.getByUserId(supabase as never)

    expect(result).toEqual({ data: null, error: 'db failed' })
  })

  it('create inserts note into notes table', async () => {
    const { builder } = createQueryBuilder()
    const supabase = createSupabaseMock(builder)
    const note = { user_id: 'u1', title: 'A', content: 'B' }

    const result = await NotesRepository.create(supabase as never, note)

    expect(supabase.from).toHaveBeenCalledWith('notes')
    expect(builder.insert).toHaveBeenCalledWith(note)
    expect(result).toEqual({ error: null })
  })

  it('deleteById deletes by id', async () => {
    const { builder } = createQueryBuilder()
    const supabase = createSupabaseMock(builder)

    const result = await NotesRepository.deleteById(supabase as never, 'note-1')

    expect(supabase.from).toHaveBeenCalledWith('notes')
    expect(builder.delete).toHaveBeenCalled()
    expect(builder.eq).toHaveBeenCalledWith('id', 'note-1')
    expect(result).toEqual({ error: null })
  })

  it('getSummaryDataByUserId selects summary fields', async () => {
    const { builder, state } = createQueryBuilder()
    const rows = [{ title: 'A', content: 'B', created_at: 'now' }]
    state.data = rows
    const supabase = createSupabaseMock(builder)

    const result = await NotesRepository.getSummaryDataByUserId(supabase as never)

    expect(builder.select).toHaveBeenCalledWith('title, content, created_at')
    expect(builder.order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(result).toEqual({ data: rows, error: null })
  })
})
