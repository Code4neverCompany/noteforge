import { List } from 'react-window'
import type { NoteMetadata } from '../../services/CachedStorageService'
import type { SortOrder } from '../../types'

interface VirtualNoteListProps {
  notes: NoteMetadata[]
  currentNoteId: string | null
  onSelectNote: (noteId: string) => void
  onTogglePin: (noteId: string) => void
  sortOrder: SortOrder
  onDragStart: (noteId: string) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (targetNoteId: string) => void
}

interface RowProps {
  notes: NoteMetadata[]
  currentNoteId: string | null
  onSelectNote: (noteId: string) => void
  onTogglePin: (noteId: string) => void
  sortOrder: SortOrder
  onDragStart: (noteId: string) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (targetNoteId: string) => void
}

interface NoteItemProps extends RowProps {
  index: number
  style: React.CSSProperties
}

const NoteItem = ({ index, style, notes, currentNoteId, onSelectNote, onTogglePin, sortOrder, onDragStart, onDragOver, onDrop }: NoteItemProps) => {

  const note = notes[index]

  return (
    <div
      style={style}
      className={`note-item ${note.pinned ? 'pinned' : ''} ${currentNoteId === note.id ? 'active' : ''}`}
      draggable={sortOrder === 'custom'}
      onDragStart={() => onDragStart(note.id)}
      onDragOver={onDragOver}
      onDrop={() => onDrop(note.id)}
      onClick={() => onSelectNote(note.id)}
    >
      <div className="note-item-content">
        <h3 className="note-item-title">{note.title || 'Untitled'}</h3>
        {note.tags && note.tags.length > 0 && (
          <div className="note-item-tags">
            {note.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="note-item-tag">
                {tag}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="note-item-tag-more">+{note.tags.length - 3}</span>
            )}
          </div>
        )}
        <p className="note-item-date">
          {new Date(note.updatedAt).toLocaleDateString()}
        </p>
      </div>
      <button
        className="note-pin-btn"
        onClick={(e) => {
          e.stopPropagation()
          onTogglePin(note.id)
        }}
        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
        title={note.pinned ? 'Unpin note' : 'Pin note'}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={note.pinned ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 17v5m-7-5 7-7 7 7m-7-7V3m-3 0h6" />
        </svg>
      </button>
    </div>
  )
}

export default function VirtualNoteList({
  notes,
  currentNoteId,
  onSelectNote,
  onTogglePin,
  sortOrder,
  onDragStart,
  onDragOver,
  onDrop
}: VirtualNoteListProps) {
  // Calculate height: each note item is approximately 80px
  const itemHeight = 80
  const containerHeight = Math.min(notes.length * itemHeight, 600) // Max 600px

  if (notes.length === 0) {
    return (
      <div className="empty-state">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="empty-icon"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
        </svg>
        <p>No notes yet</p>
        <p className="empty-hint">Create your first note to get started</p>
      </div>
    )
  }

  return (
    <List<RowProps>
      style={{ height: containerHeight, width: '100%' }}
      rowCount={notes.length}
      rowHeight={itemHeight}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rowComponent={NoteItem as any}
      rowProps={{
        notes,
        currentNoteId,
        onSelectNote,
        onTogglePin,
        sortOrder,
        onDragStart,
        onDragOver,
        onDrop
      }}
    />
  )
}
