import { SupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/lib/supabase/types'

type NoteRow = Database['public']['Tables']['notes']['Row']
type NoteInsert = Database['public']['Tables']['notes']['Insert']
type SummaryNote = Pick<NoteRow, 'title' | 'content' | 'created_at'>

type DbClient = SupabaseClient<Database>

export const NotesRepository = {
  /**
   * RLS scopes results to the authenticated user.
   */
  async getByUserId(supabase: DbClient): Promise<{ data: NoteRow[] | null; error: string | null }> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false })

    return { data, error: error?.message ?? null }
  },

  async create(supabase: DbClient, note: NoteInsert): Promise<{ error: string | null }> {
    const { error } = await supabase.from('notes').insert(note)
    return { error: error?.message ?? null }
  },

  /**
   * RLS ensures only the owner can delete.
   */
  async deleteById(supabase: DbClient, noteId: string): Promise<{ error: string | null }> {
    const { error } = await supabase.from('notes').delete().eq('id', noteId)
    return { error: error?.message ?? null }
  },

  /**
   * RLS scopes results to the authenticated user.
   */
  async getSummaryDataByUserId(
    supabase: DbClient
  ): Promise<{ data: SummaryNote[] | null; error: string | null }> {
    const { data, error } = await supabase
      .from('notes')
      .select('title, content, created_at')
      .order('created_at', { ascending: false })

    return { data, error: error?.message ?? null }
  },
}
