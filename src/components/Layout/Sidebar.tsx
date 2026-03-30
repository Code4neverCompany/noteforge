import { useState, useEffect, useRef } from 'react'
import ExportImport from '../ExportImport/ExportImport'
import { CachedStorageService, type NoteMetadata } from '../../services/CachedStorageService'
import VirtualNoteList from './VirtualNoteList'
import type { SortOrder } from '../../types'
import './Sidebar.css'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
  onCreateNote?: () => void
  onSelectNote?: (noteId: string) => void
  currentNoteId?: string | null
  noteListVersion?: number
  onShowPerformance?: () => void
  onShowShortcuts?: () => void
  registerSearchInput?: (input: HTMLInputElement | null) => void
  registerClearSearch?: (clearFn: () => void) => void
}

export default function Sidebar({ isOpen, onToggle, darkMode, onToggleDarkMode, onCreateNote, onSelectNote, currentNoteId, noteListVersion, onShowPerformance, onShowShortcuts, registerSearchInput, registerClearSearch }: SidebarProps) {
  const [notes, setNotes] = useState<NoteMetadata[]>([])
  const [sortOrder, setSortOrder] = useState<SortOrder>(() => CachedStorageService.getSortPreference())
  const [draggedNote, setDraggedNote] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [allTags, setAllTags] = useState<string[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Register search input and clear function
  useEffect(() => {
    registerSearchInput?.(searchInputRef.current)
    registerClearSearch?.(() => {
      setSearchQuery('')
      setSelectedTag(null)
    })
  }, [registerSearchInput, registerClearSearch])

  const loadNotes = () => {
    // Use optimized cached service with search caching
    const filtered = CachedStorageService.filterAndSortNotesMetadata(
      searchQuery,
      selectedTag,
      sortOrder
    )
    setNotes(filtered)
    setAllTags(CachedStorageService.getAllTags())
  }

  useEffect(() => {
    loadNotes()
  }, [sortOrder, noteListVersion, searchQuery, selectedTag])

  const handleImportComplete = () => {
    loadNotes()
  }

  const handleSortChange = (newSortOrder: SortOrder) => {
    setSortOrder(newSortOrder)
    CachedStorageService.setSortPreference(newSortOrder)
  }

  const handleTogglePin = (noteId: string) => {
    CachedStorageService.togglePin(noteId)
    loadNotes()
  }

  const handleDragStart = (noteId: string) => {
    setDraggedNote(noteId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (targetNoteId: string) => {
    if (!draggedNote || draggedNote === targetNoteId) return

    const draggedIndex = notes.findIndex(n => n.id === draggedNote)
    const targetIndex = notes.findIndex(n => n.id === targetNoteId)

    if (draggedIndex === -1 || targetIndex === -1) return

    const newNotes = [...notes]
    const [draggedItem] = newNotes.splice(draggedIndex, 1)
    newNotes.splice(targetIndex, 0, draggedItem)

    newNotes.forEach((note, index) => {
      CachedStorageService.updateCustomOrder(note.id, index)
    })

    setDraggedNote(null)
    loadNotes()
  }

  const handleTagFilterClick = (tag: string) => {
    setSelectedTag(selectedTag === tag ? null : tag)
  }

  const handleClearTagFilter = () => {
    setSelectedTag(null)
  }

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h1 className="sidebar-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="logo-icon">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
            <path d="M10 9H8" />
          </svg>
          NoteForge
        </h1>
        <button
          className="sidebar-close md:hidden"
          onClick={onToggle}
          aria-label="Close sidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="sidebar-actions">
        <button className="btn btn-primary" onClick={onCreateNote}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Note
        </button>

        <div className="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search notes..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sort-dropdown">
          <label htmlFor="sort-order" className="sort-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M7 12h10M11 18h2" />
            </svg>
            Sort by:
          </label>
          <select
            id="sort-order"
            value={sortOrder}
            onChange={(e) => handleSortChange(e.target.value as SortOrder)}
            className="sort-select"
          >
            <option value="dateModified">Date Modified</option>
            <option value="dateCreated">Date Created</option>
            <option value="title">Title</option>
            <option value="custom">Custom Order</option>
          </select>
        </div>

        {allTags.length > 0 && (
          <div className="tag-filter-container">
            <div className="tag-filter-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              Filter by tag:
            </div>
            <div className="tag-filter-buttons">
              {selectedTag && (
                <button
                  className="tag-filter-btn clear"
                  onClick={handleClearTagFilter}
                  title="Clear tag filter"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                  Clear
                </button>
              )}
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={`tag-filter-btn ${selectedTag === tag ? 'active' : ''}`}
                  onClick={() => handleTagFilterClick(tag)}
                  title={`Filter by ${tag}`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="notes-list">
        <div className="notes-list-header">
          <h2>All Notes</h2>
          <span className="notes-count">{notes.length}</span>
        </div>

        <div className="notes-items">
          <VirtualNoteList
            notes={notes}
            currentNoteId={currentNoteId || null}
            onSelectNote={(noteId) => onSelectNote?.(noteId)}
            onTogglePin={handleTogglePin}
            sortOrder={sortOrder}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        </div>
      </div>

      <div className="sidebar-footer">
        <ExportImport onImportComplete={handleImportComplete} />

        <button
          className="theme-toggle"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={`${darkMode ? 'Light' : 'Dark'} mode (Ctrl+Shift+D)`}
        >
          {darkMode ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>

        <button
          className="shortcuts-btn"
          onClick={onShowShortcuts}
          title="Keyboard shortcuts (?)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" />
          </svg>
        </button>

        {onShowPerformance && (
          <button
            className="performance-btn"
            onClick={onShowPerformance}
            title="Performance Dashboard (Ctrl+Shift+P)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </button>
        )}
      </div>
    </aside>
  )
}
