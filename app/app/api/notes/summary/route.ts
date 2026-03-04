import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { NextResponse } from 'next/server'
import { listNotesForUser } from '@/lib/notes/server'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY is not configured on the server' },
      { status: 500 }
    )
  }

  try {
    const notes = await listNotesForUser(supabase, user.id)

    if (notes.length === 0) {
      return NextResponse.json({
        summary: 'No notes yet. Create notes to generate an AI summary.',
      })
    }

    const noteText = notes
      .map((note, index) => {
        const content = note.content?.trim() || '(no content)'
        return `Note ${index + 1}\nTitle: ${note.title}\nContent: ${content}`
      })
      .join('\n\n---\n\n')

    const { text } = await generateText({
      model: openai('gpt-5-mini'),
      system:
        'You summarize personal notes. Return concise, actionable bullets and mention major themes, decisions, tasks, and reminders.',
      prompt: `Summarize these notes:\n\n${noteText}`,
    })

    return NextResponse.json({ summary: text })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate summary'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
