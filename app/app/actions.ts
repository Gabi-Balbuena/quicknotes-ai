'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// =============================================================================
// TODO 2: CREATE NEW NOTE - Server Actions
// =============================================================================

export async function createNote(formData: FormData) {
  const supabase = await createClient()

  // Verify user is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Extract form data
  const title = formData.get('title') as string
  const content = formData.get('content') as string

  // Validate input
  if (!title || title.trim() === '') {
    return { error: 'Title is required' }
  }

  // Insert note into Supabase
  // RLS policies automatically set user_id to auth.uid()
  const { error } = await supabase
    .from('notes')
    .insert({
      user_id: user.id,
      title: title.trim(),
      content: content?.trim() || '',
    })

  if (error) {
    console.error('Error creating note:', error)
    return { error: 'Failed to create note' }
  }

  // Revalidate the page to show the new note
  revalidatePath('/')
  
  return { success: true }
}

// =============================================================================
// TODO 3: DELETE NOTE - Server Action
// =============================================================================

export async function deleteNote(noteId: string) {
  const supabase = await createClient()

  // Verify user is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Delete note from Supabase
  // RLS policies ensure user can only delete their own notes
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)
    .eq('user_id', user.id) // Extra safety: explicit user_id check

  if (error) {
    console.error('Error deleting note:', error)
    return { error: 'Failed to delete note' }
  }

  // Revalidate the page to update the notes list
  revalidatePath('/')
  
  return { success: true }
}

// =============================================================================
// TODO 4: AI SUMMARIZE - Server Action
// =============================================================================

export async function summarizeNotes() {
  const supabase = await createClient()

  // Verify user is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all user's notes
  const { data: notes, error } = await supabase
    .from('notes')
    .select('title, content')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching notes:', error)
    return { error: 'Failed to fetch notes' }
  }

  if (!notes || notes.length === 0) {
    return { error: 'No notes available to summarize' }
  }

  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    return { error: 'OpenAI API key not configured' }
  }

  try {
    // Call OpenAI API with gpt-5-mini model (Responses API)
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-5-mini',
        input: [
          {
            role: 'developer',
            content: 'You are a helpful assistant that summarizes notes. Provide a concise and insightful summary of the user\'s notes, highlighting key themes, important points, and patterns.'
          },
          {
            role: 'user',
            content: `Please summarize these notes:\n\n${JSON.stringify({ notes }, null, 2)}`
          }
        ],
        max_output_tokens: 500,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('OpenAI API error:', errorData)
      return { error: `OpenAI API error: ${response.status} ${response.statusText}` }
    }

    const data = await response.json()
    const summary = data.output_text

    if (!summary) {
      return { error: 'No summary generated' }
    }

    return { success: true, summary }
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    return { error: 'Failed to generate summary' }
  }
}
