import { useState, useEffect, useRef, useCallback } from 'react'
import type { Note } from '../../types'
import { CachedStorageService } from '../../services/CachedStorageService'
import TagInput from '../TagInput/TagInput'
import { useUndoRedo } from '../../hooks/useUndoRedo'
import './NoteEditor.css'

interface NoteEditorProps {
  noteId: string | null
  onNoteChange?: () => void
  onNoteDelete?: () => void
  onNavigateToNote?: (noteId: string) => void
}

export default function NoteEditor({ noteId, onNoteChange, onNoteDelete, onNavigateToNote }: NoteEditorProps) {
  const [note, setNote] = useState<Note | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [backlinks, setBacklinks] = useState<Note[]>([])
  const [linkedNotes, setLinkedNotes] = useState<Note[]>([])
  const autoSaveTimerRef = useRef<number | null>(null)
  const isUndoRedoAction = useRef(false)

  const {
    currentState,
    canUndo,
    canRedo,
    undo,
    redo,
    pushState,
    resetHistory,
  } = useUndoRedo({ title: '', content: '' })

  // Load note on mount or when noteId changes
  useEffect(() => {
    const loadNote = () => {
      if (noteId) {
        const loadedNote = CachedStorageService.getNote(noteId)
        if (loadedNote) {
          setNote(loadedNote)
          setTitle(loadedNote.title)
          setContent(loadedNote.content)
          setTags(loadedNote.tags || [])
          resetHistory({ title: loadedNote.title, content: loadedNote.content })

          const backlinkNotes = loadedNote.backlinks
            .map(id => CachedStorageService.getNote(id))
            .filter((n): n is Note => n !== null)
          setBacklinks(backlinkNotes)

          const outgoingLinkedNotes = loadedNote.linkedNotes
            .map(id => CachedStorageService.getNote(id))
            .filter((n): n is Note => n !== null)
          setLinkedNotes(outgoingLinkedNotes)
        }
      } else {
        setNote(null)
        setTitle('')
        setContent('')
        setTags([])
        setBacklinks([])
        setLinkedNotes([])
        resetHistory({ title: '', content: '' })
      }
    }
    loadNote()
  }, [noteId, resetHistory])

  const saveNote = (newTitle: string, newContent: string, newTags: string[]) => {
    if (!noteId) return

    CachedStorageService.updateNote(noteId, {
      title: newTitle,
      content: newContent,
      tags: newTags,
    })

    const updatedNote = CachedStorageService.getNote(noteId)
    if (updatedNote) {
      const backlinkNotes = updatedNote.backlinks
        .map(id => CachedStorageService.getNote(id))
        .filter((n): n is Note => n !== null)
      setBacklinks(backlinkNotes)

      const outgoingLinkedNotes = updatedNote.linkedNotes
        .map(id => CachedStorageService.getNote(id))
        .filter((n): n is Note => n !== null)
      setLinkedNotes(outgoingLinkedNotes)
    }

    if (onNoteChange) {
      onNoteChange()
    }
  }

  // Sync undo/redo state with editor
  useEffect(() => {
    if (isUndoRedoAction.current && noteId) {
      setTitle(currentState.title)
      setContent(currentState.content)

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }

      autoSaveTimerRef.current = setTimeout(() => {
        CachedStorageService.updateNote(noteId, {
          title: currentState.title,
          content: currentState.content,
          tags: tags,
        })

        if (onNoteChange) {
          onNoteChange()
        }
      }, 500)

      isUndoRedoAction.current = false
    }
  }, [currentState, tags, noteId, onNoteChange])

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        if (canUndo) {
          isUndoRedoAction.current = true
          undo()
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault()
        if (canRedo) {
          isUndoRedoAction.current = true
          redo()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canUndo, canRedo, undo, redo])

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setTitle(newTitle)
    pushState({ title: newTitle, content })

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    autoSaveTimerRef.current = setTimeout(() => {
      saveNote(newTitle, content, tags)
    }, 500)
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value
    setContent(newContent)
    pushState({ title, content: newContent })

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    autoSaveTimerRef.current = setTimeout(() => {
      saveNote(title, newContent, tags)
    }, 500)
  }

  const handleTagsChange = (newTags: string[]) => {
    setTags(newTags)

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    autoSaveTimerRef.current = setTimeout(() => {
      saveNote(title, content, newTags)
    }, 500)
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true)
  }

  const handleDeleteConfirm = () => {
    if (!noteId) return

    CachedStorageService.deleteNote(noteId)
    setShowDeleteConfirm(false)

    if (onNoteDelete) {
      onNoteDelete()
    }
  }

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false)
  }

  const handleUndo = useCallback(() => {
    if (canUndo) {
      isUndoRedoAction.current = true
      undo()
    }
  }, [canUndo, undo])

  const handleRedo = useCallback(() => {
    if (canRedo) {
      isUndoRedoAction.current = true
      redo()
    }
  }, [canRedo, redo])

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [])

  if (!noteId || !note) {
    return (
      <div className="editor-container">
        <div className="editor-content">
          <div className="placeholder-editor">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="placeholder-icon">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
              <path d="M10 9H8" />
            </svg>
            <h2>Select a note or create a new one</h2>
            <p>Your notes will appear here once you create them.</p>
            <div className="keyboard-hints">
              <div className="hint">
                <kbd>Ctrl</kbd> + <kbd>B</kbd>
                <span>Toggle sidebar</span>
              </div>
              <div className="hint">
                <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>D</kbd>
                <span>Toggle dark mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="editor-container">
      <div className="editor-header">
        <div className="editor-title-row">
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled"
            className="editor-title-input"
          />
          <div className="editor-actions">
            <button
              onClick={handleUndo}
              className="editor-action-btn"
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 7v6h6" />
                <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
              </svg>
            </button>
            <button
              onClick={handleRedo}
              className="editor-action-btn"
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 7v6h-6" />
                <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
              </svg>
            </button>
            <button
              onClick={handleDeleteClick}
              className="delete-note-btn"
              title="Delete note"
              aria-label="Delete note"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>
        </div>
        <TagInput
          tags={tags}
          allTags={CachedStorageService.getAllTags()}
          onChange={handleTagsChange}
        />
        <div className="editor-meta">
          <span className="editor-date">
            Modified {new Date(note.updatedAt).toLocaleDateString()} at {new Date(note.updatedAt).toLocaleTimeString()}
          </span>
          <span className="editor-autosave">Auto-saving...</span>
        </div>
      </div>

      <div className="editor-content">
        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing... Use [[Note Title]] to link to other notes"
          className="editor-textarea"
        />
      </div>

      {(linkedNotes.length > 0 || backlinks.length > 0) && (
        <div className="links-footer">
          {linkedNotes.length > 0 && (
            <div className="links-section">
              <h3 className="links-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                Linked Notes ({linkedNotes.length})
              </h3>
              <ul className="links-list">
                {linkedNotes.map(linkedNote => (
                  <li key={linkedNote.id} className="link-item">
                    <button
                      onClick={() => onNavigateToNote?.(linkedNote.id)}
                      className="link-button"
                      title={`Go to "${linkedNote.title}"`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                      </svg>
                      {linkedNote.title || 'Untitled'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {backlinks.length > 0 && (
            <div className="links-section">
              <h3 className="links-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                Backlinks ({backlinks.length})
              </h3>
              <ul className="links-list">
                {backlinks.map(backlinkNote => (
                  <li key={backlinkNote.id} className="link-item">
                    <button
                      onClick={() => onNavigateToNote?.(backlinkNote.id)}
                      className="link-button"
                      title={`Go to "${backlinkNote.title}"`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                      </svg>
                      {backlinkNote.title || 'Untitled'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {showDeleteConfirm && (
        <div className="delete-confirm-overlay" onClick={handleDeleteCancel}>
          <div className="delete-confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Note?</h3>
            <p>Are you sure you want to delete "{title || 'Untitled'}"? This action cannot be undone.</p>
            <div className="delete-confirm-actions">
              <button onClick={handleDeleteCancel} className="btn-cancel">
                Cancel
              </button>
              <button onClick={handleDeleteConfirm} className="btn-delete">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
