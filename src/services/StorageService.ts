import type { Note } from '../types'

const STORAGE_KEY = 'noteforge-notes'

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
  }

  static updateNote(id: string, updates: Partial<Note>): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === id)
    if (index !== -1) {
      notes[index] = { ...notes[index], ...updates, updatedAt: Date.now() }
      this.saveNotes(notes)
    }
  }

  static deleteNote(id: string): void {
    const notes = this.getAllNotes()
    const filtered = notes.filter(note => note.id !== id)
    this.saveNotes(filtered)
  }

  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEY)
  }
}
