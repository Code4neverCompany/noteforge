import type { Note, SortOrder } from '../types'
import { LinkParser } from '../utils/LinkParser'

const STORAGE_KEY = 'noteforge-notes'
const SORT_PREFERENCE_KEY = 'noteforge-sort-order'

export class StorageService {
  static getAllNotes(): Note[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (!data) return []
      return JSON.parse(data) as Note[]
    } catch (error) {
      console.error('Failed to load notes from localStorage:', error)
      return []
    }
  }

  static saveNotes(notes: Note[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
    } catch (error) {
      console.error('Failed to save notes to localStorage:', error)
      throw new Error('Failed to save notes. Storage might be full.')
    }
  }

  static getNote(id: string): Note | null {
    const notes = this.getAllNotes()
    return notes.find(note => note.id === id) || null
  }

  static addNote(note: Note): void {
    const notes = this.getAllNotes()
    notes.push(note)
    this.saveNotes(notes)
    this.computeBacklinks()
  }

  static updateNote(id: string, updates: Partial<Note>): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === id)
    if (index !== -1) {
      notes[index] = { ...notes[index], ...updates, updatedAt: Date.now() }
      this.saveNotes(notes)
      this.computeBacklinks()
    }
  }

  static deleteNote(id: string): void {
    const notes = this.getAllNotes()
    const filtered = notes.filter(note => note.id !== id)
    this.saveNotes(filtered)
    this.computeBacklinks()
  }

  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEY)
  }

  static togglePin(id: string): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === id)
    if (index !== -1) {
      notes[index] = { ...notes[index], pinned: !notes[index].pinned }
      this.saveNotes(notes)
    }
  }

  static getSortPreference(): SortOrder {
    try {
      const saved = localStorage.getItem(SORT_PREFERENCE_KEY)
      if (saved && ['dateCreated', 'dateModified', 'title', 'custom'].includes(saved)) {
        return saved as SortOrder
      }
      return 'dateModified'
    } catch {
      return 'dateModified'
    }
  }

  static setSortPreference(sortOrder: SortOrder): void {
    try {
      localStorage.setItem(SORT_PREFERENCE_KEY, sortOrder)
    } catch (error) {
      console.error('Failed to save sort preference:', error)
    }
  }

  static sortNotes(notes: Note[], sortOrder: SortOrder): Note[] {
    const sorted = [...notes].sort((a, b) => {
      switch (sortOrder) {
        case 'dateCreated':
          return b.createdAt - a.createdAt
        case 'dateModified':
          return b.updatedAt - a.updatedAt
        case 'title':
          return a.title.localeCompare(b.title)
        case 'custom':
          return (a.customOrder ?? Infinity) - (b.customOrder ?? Infinity)
        default:
          return b.updatedAt - a.updatedAt
      }
    })

    const pinned = sorted.filter(note => note.pinned)
    const unpinned = sorted.filter(note => !note.pinned)

    return [...pinned, ...unpinned]
  }

  static updateCustomOrder(noteId: string, newOrder: number): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === noteId)
    if (index !== -1) {
      notes[index] = { ...notes[index], customOrder: newOrder }
      this.saveNotes(notes)
    }
  }

  static filterNotes(notes: Note[], searchQuery: string): Note[] {
    if (!searchQuery.trim()) {
      return notes
    }

    const query = searchQuery.toLowerCase()
    return notes.filter(note => {
      const titleMatch = note.title.toLowerCase().includes(query)
      const contentMatch = note.content.toLowerCase().includes(query)
      return titleMatch || contentMatch
    })
  }

  static getAllTags(): string[] {
    const notes = this.getAllNotes()
    const tagsSet = new Set<string>()
    notes.forEach(note => {
      note.tags?.forEach(tag => tagsSet.add(tag))
    })
    return Array.from(tagsSet).sort()
  }

  static filterNotesByTag(notes: Note[], selectedTag: string | null): Note[] {
    if (!selectedTag) {
      return notes
    }
    return notes.filter(note => note.tags?.includes(selectedTag))
  }

  static findNoteByTitle(title: string): Note | null {
    const notes = this.getAllNotes()
    return notes.find(note => note.title.toLowerCase() === title.toLowerCase()) || null
  }

  static extractLinkedNotes(content: string): string[] {
    const linkTitles = LinkParser.extractLinks(content)
    const noteIds: string[] = []

    linkTitles.forEach(title => {
      const note = this.findNoteByTitle(title)
      if (note) {
        noteIds.push(note.id)
      }
    })

    return noteIds
  }

  static computeBacklinks(): void {
    const notes = this.getAllNotes()

    notes.forEach(note => {
      note.linkedNotes = this.extractLinkedNotes(note.content)
      note.backlinks = []
    })

    notes.forEach(note => {
      note.linkedNotes.forEach(linkedNoteId => {
        const linkedNote = notes.find(n => n.id === linkedNoteId)
        if (linkedNote && !linkedNote.backlinks.includes(note.id)) {
          linkedNote.backlinks.push(note.id)
        }
      })
    })

    this.saveNotes(notes)
  }
}
