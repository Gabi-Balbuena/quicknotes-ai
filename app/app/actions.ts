'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  createNoteForUser,
  deleteNoteForUser,
  summarizeNotesForUser,
} from '@/lib/use-cases/notes'

export async function createNote(formData: FormData) {
  const supabase = await createClient()

  const title = String(formData.get('title') ?? '').trim()
  const content = String(formData.get('content') ?? '').trim()
  const result = await createNoteForUser(supabase, { title, content })
  if (result.error) {
    return { error: result.error }
  }

  revalidatePath('/')
  return { success: true }
}

export async function deleteNote(formData: FormData) {
  const supabase = await createClient()

  const noteId = String(formData.get('noteId') ?? '')
  const result = await deleteNoteForUser(supabase, noteId)
  if (result.error) {
    return { error: result.error }
  }

  revalidatePath('/')
  return { success: true }
}

export async function summarizeNotes() {
  const supabase = await createClient()
  return summarizeNotesForUser(supabase)
}
