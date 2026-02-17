'use client'

import { Button } from '@/components/ui/button'
import { deleteNote } from './actions'

export function DeleteNoteButton({ noteId }: { noteId: string }) {
	return (
		<Button
			variant="ghost"
			size="sm"
			onClick={async () => {
				await deleteNote(noteId)
			}}
		>
			Delete
		</Button>
	)
}
