'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createNote(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string

  if (!title?.trim()) {
    return { error: 'Title is required' }
  }

  const { error } = await supabase.from('notes').insert({
    user_id: user.id,
    title: title.trim(),
    content: content?.trim() || null,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/app')
}

export async function deleteNote(noteId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  if (!noteId) {
    return { error: 'Note ID is required' }
  }

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/app')
}
