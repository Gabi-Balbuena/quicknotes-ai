import OpenAI from 'openai'
import { SupabaseClient } from '@supabase/supabase-js'
import { NotesRepository } from '@/lib/repositories/notes-repository'
import { Database } from '@/lib/supabase/types'

type DbClient = SupabaseClient<Database>
type NotesInput = { title: string; content?: string | null }

async function requireUser(supabase: DbClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { user: null, error: 'Unauthorized' as const }
  }

  return { user, error: null }
}

export async function getNotesForUser(supabase: DbClient) {
  const auth = await requireUser(supabase)
  if (auth.error) {
    return { error: auth.error, data: [] }
  }

  const result = await NotesRepository.getByUserId(supabase)
  if (result.error) {
    return { error: result.error, data: [] }
  }

  return { error: null, data: result.data ?? [] }
}

export async function createNoteForUser(supabase: DbClient, input: NotesInput) {
  const auth = await requireUser(supabase)
  if (auth.error) {
    return { error: auth.error }
  }

  const title = input.title.trim()
  const content = input.content?.trim() ?? ''

  if (!title) {
    return { error: 'Title is required' }
  }

  const result = await NotesRepository.create(supabase, {
    user_id: auth.user.id,
    title,
    content: content || null,
  })

  if (result.error) {
    return { error: result.error }
  }

  return { success: true }
}

export async function deleteNoteForUser(supabase: DbClient, noteId: string) {
  const auth = await requireUser(supabase)
  if (auth.error) {
    return { error: auth.error }
  }

  if (!noteId) {
    return { error: 'Note id is required' }
  }

  const result = await NotesRepository.deleteById(supabase, noteId)
  if (result.error) {
    return { error: result.error }
  }

  return { success: true }
}

export async function summarizeNotesForUser(supabase: DbClient) {
  const auth = await requireUser(supabase)
  if (auth.error) {
    return { error: auth.error }
  }

  const result = await NotesRepository.getSummaryDataByUserId(supabase)
  if (result.error) {
    return { error: result.error }
  }

  const notes = result.data ?? []
  if (notes.length === 0) {
    return { summary: 'No notes found to summarize yet.' }
  }

  const openaiApiKey = process.env.OPENAI_API_KEY
  if (!openaiApiKey) {
    return { error: 'OPENAI_API_KEY is not configured' }
  }

  const notesText = notes
    .map((note, index) => {
      const body = note.content?.trim() || '(No content)'
      return `${index + 1}. ${note.title}\n${body}`
    })
    .join('\n\n')

  const openai = new OpenAI({ apiKey: openaiApiKey })
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.3,
    messages: [
      {
        role: 'system',
        content:
          'You summarize personal notes. Return a concise summary with key themes and action items in plain text.',
      },
      {
        role: 'user',
        content: `Please summarize these notes:\n\n${notesText}`,
      },
    ],
  })

  const summary = response.choices[0]?.message?.content?.trim()
  if (!summary) {
    return { error: 'Failed to generate summary' }
  }

  return { summary }
}
