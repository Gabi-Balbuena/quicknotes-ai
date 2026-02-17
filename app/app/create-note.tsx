'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useState } from 'react'
import { createNote } from './actions'

export function CreateNoteButton() {
	const [open, setOpen] = useState(false)

	if (!open) {
		return <Button onClick={() => setOpen(true)}>+ New Note</Button>
	}

	return (
		<form
			action={async formData => {
				await createNote(formData)
				setOpen(false)
			}}
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
		>
			<div className="bg-white rounded-lg p-6 w-full max-w-md space-y-4">
				<h3 className="text-lg font-semibold">New Note</h3>
				<div className="space-y-2">
					<Label htmlFor="title">Title</Label>
					<Input id="title" name="title" required />
				</div>
				<div className="space-y-2">
					<Label htmlFor="content">Content</Label>
					<Textarea id="content" name="content" rows={4} />
				</div>
				<div className="flex gap-2 justify-end">
					<Button
						type="button"
						variant="outline"
						onClick={() => setOpen(false)}
					>
						Cancel
					</Button>
					<Button type="submit">Save</Button>
				</div>
			</div>
		</form>
	)
}
