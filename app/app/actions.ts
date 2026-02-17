'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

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

	const { error } = await supabase.from('notes').insert({
		user_id: user.id,
		title,
		content,
	})

	if (error) {
		return { error: error.message }
	}

	revalidatePath('/', 'layout')
}

export async function deleteNote(noteId: string) {
	const supabase = await createClient()
	const {
		data: { user },
	} = await supabase.auth.getUser()

	if (!user) {
		return { error: 'Not authenticated' }
	}

	const { error } = await supabase
		.from('notes')
		.delete()
		.eq('id', noteId)
		.eq('user_id', user.id)

	if (error) {
		return { error: error.message }
	}

	revalidatePath('/', 'layout')
}

export async function summarizeNotes() {
	const supabase = await createClient()
	const {
		data: { user },
	} = await supabase.auth.getUser()

	if (!user) {
		return { error: 'Not authenticated' }
	}

	const { data: notes, error } = await supabase
		.from('notes')
		.select('title, content')
		.eq('user_id', user.id)

	if (error) {
		return { error: error.message }
	}

	if (!notes || notes.length === 0) {
		return { error: 'No notes to summarize' }
	}

	const notesText = notes
		.map(n => `Title: ${n.title}\nContent: ${n.content}`)
		.join('\n\n')

	const res = await fetch('https://api.openai.com/v1/chat/completions', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
		},
		body: JSON.stringify({
			model: 'gpt-4o-mini',
			messages: [
				{
					role: 'system',
					content:
						'You are a helpful assistant. The user has a collection of notes. Provide a brief high-level overview: what themes or topics they cover, any action items or deadlines, and key takeaways. Keep it to 2-3 short paragraphs. Do not just repeat the notes back.',
				},
				{
					role: 'user',
					content: notesText,
				},
			],
		}),
	})

	if (!res.ok) {
		return { error: 'Failed to generate summary' }
	}

	const data = await res.json()
	return { summary: data.choices[0].message.content }
}
