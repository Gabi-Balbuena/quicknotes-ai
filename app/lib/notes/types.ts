import type { Database } from '../supabase/types'

export type Note = Database['public']['Tables']['notes']['Row']

export interface CreateNoteInput {
  title: string
  content?: string | null
}

export interface UpdateNoteInput {
  title?: string
  content?: string | null
}
