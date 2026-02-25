import { deleteNote } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type NoteItemProps = {
  note: {
    id: string
    title: string
    content: string | null
    created_at: string
  }
}

export function NoteItem({ note }: NoteItemProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{note.title}</CardTitle>
          <form action={deleteNote}>
            <input type="hidden" name="id" value={note.id} />
            <Button variant="ghost" size="sm" type="submit">
              Delete
            </Button>
          </form>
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
  )
}
