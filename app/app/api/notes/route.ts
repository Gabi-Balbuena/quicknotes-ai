import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createNoteForUser, listNotesForUser } from '@/lib/notes/server'
import type { CreateNoteInput } from '@/lib/notes/types'

async function getAuthenticatedUserId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { supabase, userId: user?.id }
}

export async function GET() {
  const { supabase, userId } = await getAuthenticatedUserId()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const notes = await listNotesForUser(supabase, userId)
    return NextResponse.json(notes)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch notes'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const { supabase, userId } = await getAuthenticatedUserId()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let payload: CreateNoteInput

  try {
    payload = (await request.json()) as CreateNoteInput
  } catch (_) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  try {
    const note = await createNoteForUser(supabase, userId, payload)
    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create note'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
