import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const { data: notes, error: dbError } = await supabase
    .from('notes')
    .select('title, content')
    .order('created_at', { ascending: false })

  if (dbError) {
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }

  if (!notes || notes.length === 0) {
    return NextResponse.json({ error: 'No notes to summarize' }, { status: 400 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 })
  }

  try {
    const openai = new OpenAI({ apiKey })

    const notesText = notes
      .map((n, i) => `${i + 1}. Title: ${n.title}\n   Content: ${n.content || '(no content)'}`)
      .join('\n\n')

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a helpful assistant that summarizes notes. Provide a concise summary highlighting key themes, important points, and any action items. Keep the summary clear and well-organized.',
        },
        {
          role: 'user',
          content: `Please summarize the following ${notes.length} notes:\n\n${notesText}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const summary = completion.choices[0].message.content
    return NextResponse.json({ summary })
  } catch (err) {
    console.error('OpenAI error:', err)
    return NextResponse.json(
      { error: 'Failed to generate summary. Please try again.' },
      { status: 500 }
    )
  }
}
