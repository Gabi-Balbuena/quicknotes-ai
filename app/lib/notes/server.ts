import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../supabase/types'
import type { CreateNoteInput, Note, UpdateNoteInput } from './types'

type NotesSupabaseClient = SupabaseClient<Database>

const NOTE_COLUMNS = 'id, user_id, title, content, created_at, updated_at'

function sanitizeCreateInput(input: CreateNoteInput): CreateNoteInput {
  return {
    title: input.title.trim(),
    content: input.content ?? null,
  }
}

function sanitizeUpdateInput(input: UpdateNoteInput): UpdateNoteInput {
  const payload: UpdateNoteInput = {}

  if (typeof input.title === 'string') {
    payload.title = input.title.trim()
  }

  if (input.content !== undefined) {
    payload.content = input.content
  }

  return payload
}

export async function listNotesForUser(
  supabase: NotesSupabaseClient,
  userId: string
): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function getNoteForUser(
  supabase: NotesSupabaseClient,
  userId: string,
  noteId: string
): Promise<Note | null> {
  const { data, error } = await supabase
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('id', noteId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function createNoteForUser(
  supabase: NotesSupabaseClient,
  userId: string,
  input: CreateNoteInput
): Promise<Note> {
  const payload = sanitizeCreateInput(input)

  if (!payload.title) {
    throw new Error('Title is required')
  }

  const { data, error } = await supabase
    .from('notes')
    .insert({
      user_id: userId,
      title: payload.title,
      content: payload.content ?? null,
    })
    .select(NOTE_COLUMNS)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function updateNoteForUser(
  supabase: NotesSupabaseClient,
  userId: string,
  noteId: string,
  input: UpdateNoteInput
): Promise<Note | null> {
  const payload = sanitizeUpdateInput(input)

  if (payload.title !== undefined && !payload.title) {
    throw new Error('Title is required')
  }

  if (Object.keys(payload).length === 0) {
    throw new Error('At least one field is required')
  }

  const { data, error } = await supabase
    .from('notes')
    .update(payload)
    .eq('id', noteId)
    .eq('user_id', userId)
    .select(NOTE_COLUMNS)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function deleteNoteForUser(
  supabase: NotesSupabaseClient,
  userId: string,
  noteId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return Boolean(data)
}
