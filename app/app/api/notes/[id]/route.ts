import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteNoteForUser, getNoteForUser, updateNoteForUser } from '@/lib/notes/server'
import type { UpdateNoteInput } from '@/lib/notes/types'

interface RouteContext {
  params: {
    id: string
  }
}

async function getAuthenticatedUserId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { supabase, userId: user?.id }
}

function getNoteId(params: RouteContext['params']): string | null {
  const noteId = params.id?.trim()
  return noteId ? noteId : null
}

export async function GET(_: Request, context: RouteContext) {
  const noteId = getNoteId(context.params)

  if (!noteId) {
    return NextResponse.json({ error: 'Note ID is required' }, { status: 400 })
  }

  const { supabase, userId } = await getAuthenticatedUserId()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const note = await getNoteForUser(supabase, userId, noteId)
    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    return NextResponse.json(note)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch note'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const noteId = getNoteId(context.params)

  if (!noteId) {
    return NextResponse.json({ error: 'Note ID is required' }, { status: 400 })
  }

  const { supabase, userId } = await getAuthenticatedUserId()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let payload: UpdateNoteInput

  try {
    payload = (await request.json()) as UpdateNoteInput
  } catch (_) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  try {
    const note = await updateNoteForUser(supabase, userId, noteId, payload)
    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    return NextResponse.json(note)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update note'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  const noteId = getNoteId(context.params)

  if (!noteId) {
    return NextResponse.json({ error: 'Note ID is required' }, { status: 400 })
  }

  const { supabase, userId } = await getAuthenticatedUserId()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const deleted = await deleteNoteForUser(supabase, userId, noteId)
    if (!deleted) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    return new Response(null, { status: 204 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete note'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
