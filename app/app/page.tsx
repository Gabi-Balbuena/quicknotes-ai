import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signout } from './login/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NewNoteDialog } from './NewNoteDialog'
import { DeleteNoteButton } from './DeleteNoteButton'
import { AISummarizeButton } from './AISummarizeButton'

// =============================================================================
// QUICKNOTES AI - TECHNICAL ASSESSMENT
// =============================================================================
// Welcome! You need to implement 4 features in this file.
// Look for TODO comments below for each feature.
//
// DATABASE SCHEMA:
// notes (id, user_id, title, content, created_at, updated_at)

export default async function NotesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // ===========================================================================
  // TODO 1: CONNECT NOTES TO DATABASE ✅ COMPLETED
  // ===========================================================================
  // Fetch notes from Supabase with RLS security policies applied automatically.
  // RLS ensures users can only see their own notes.
  
  const { data: notes, error } = await supabase
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false })

  // Handle database errors
  if (error) {
    console.error('Error fetching notes:', error)
  }

  // Use fetched notes or empty array as fallback
  const displayNotes = notes || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">QuickNotes AI</h1>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>
          <form action={signout}>
            <Button variant="outline" type="submit">
              Sign Out
            </Button>
          </form>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">My Notes</h2>
          <div className="flex gap-3">
            {/* ================================================================
                TODO 4: AI SUMMARIZE FEATURE ✅ COMPLETED
                ================================================================
                Implemented AI summarize feature that:
                1. Fetches all user's notes from Supabase
                2. Sends notes in JSON format to OpenAI API (gpt-5-mini-2025-08-07)
                3. Displays the AI-generated summary in a modal dialog
             
                ================================================================ */}
            <AISummarizeButton />

            {/* ================================================================
                TODO 2: CREATE NEW NOTE ✅ COMPLETED
                ================================================================
                Implemented a dialog/form that:
                1. Shows a modal form to input title and content
                2. Saves the new note to Supabase using Server Actions
                3. Refreshes the notes list with revalidatePath

                ================================================================ */}
            <NewNoteDialog />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {displayNotes.map((note) => (
            <Card key={note.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{note.title}</CardTitle>
                  {/* ============================================================
                      TODO 3: DELETE NOTE ✅ COMPLETED
                      ============================================================
                      Implemented delete button that:
                      1. Shows confirmation dialog before deletion
                      2. Removes the note from Supabase using Server Action
                      3. Refreshes the notes list with revalidatePath

                      ============================================================ */}
                  <DeleteNoteButton noteId={note.id} noteTitle={note.title} />
                </div>
                <CardDescription>
                  {new Date(note.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 line-clamp-4">
                  {note.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {displayNotes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No notes yet. Create your first note!</p>
            <NewNoteDialog />
          </div>
        )}
      </main>
    </div>
  )
}
