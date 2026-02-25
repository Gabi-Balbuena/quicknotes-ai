'use server'

import { revalidatePath } from 'next/cache'
import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/supabase/types'

type NoteRow = Database['public']['Tables']['notes']['Row']
export type ListNoteItem = Pick<NoteRow, 'id' | 'title' | 'content' | 'created_at'>

export async function listNotes(): Promise<{
  user: { id: string; email?: string } | null
  notes: ListNoteItem[]
}> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { user: null, notes: [] }
  }

  const { data: notesData } = await supabase
    .from('notes')
    .select('id, title, content, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const notes: ListNoteItem[] = notesData ?? []
  return { user: { id: user.id, email: user.email }, notes }
}

export async function createNote(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to create a note.' }
  }

  const title = (formData.get('title') as string)?.trim()
  const content = (formData.get('content') as string)?.trim() ?? null

  if (!title) {
    return { error: 'Title is required.' }
  }

  const { error } = await supabase.from('notes').insert({
    user_id: user.id,
    title,
    content: content || null,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  return { error: null }
}

export async function deleteNote(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to delete a note.' }
  }

  const id = formData.get('id') as string
  if (!id) {
    return { error: 'Note ID is required.' }
  }

  const { error } = await supabase.from('notes').delete().eq('id', id).eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  return { error: null }
}

export async function summarizeNotes(): Promise<{
  summary: string | null
  error: string | null
}> {
  const { user, notes } = await listNotes()

  if (!user) {
    return { summary: null, error: 'You must be logged in to summarize notes.' }
  }

  if (notes.length === 0) {
    return { summary: null, error: 'You have no notes to summarize.' }
  }

  const apiKey = process.env.OPENAI_API_KEY || ""

  if (!apiKey) {
    return { summary: null, error: 'OpenAI API key is not configured.' }
  }

  console.log(apiKey)
  

  const notesText = notes
    .map(
      (n) => `## ${n.title}\n${n.content ?? '(no content)'}`
    )
    .join('\n\n')

  const openai = new OpenAI({ apiKey })

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a helpful assistant. Summarize the user\'s notes concisely. Highlight main themes, key points, and any action items or important details. Use clear paragraphs.',
        },
        {
          role: 'user',
          content: `Summarize these notes:\n\n${notesText}`,
        },
      ],
    })

    const summary = completion.choices[0]?.message?.content?.trim() ?? null
    if (!summary) {
      return { summary: null, error: 'No summary was generated.' }
    }
    return { summary, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate summary.'
    return { summary: null, error: message }
  }
}
