import type { Note, NoteExport } from '../types'
import { CachedStorageService } from './CachedStorageService'
import { StorageService } from './StorageService'

export class ExportImportService {
  private static readonly EXPORT_VERSION = '1.0.0'

  /**
   * Export all notes as JSON and trigger download
   */
  static exportAllAsJSON(): void {
    const notes = CachedStorageService.getAllNotes()
    const exportData: NoteExport = {
      version: this.EXPORT_VERSION,
      exportedAt: Date.now(),
      notes,
    }

    const jsonString = JSON.stringify(exportData, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `noteforge-export-${timestamp}.json`

    this.downloadFile(url, filename)
    URL.revokeObjectURL(url)
  }

  /**
   * Export a single note as Markdown and trigger download
   */
  static exportNoteAsMarkdown(note: Note): void {
    const markdown = this.noteToMarkdown(note)
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const safeTitle = note.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()
    const filename = `${safeTitle}.md`

    this.downloadFile(url, filename)
    URL.revokeObjectURL(url)
  }

  /**
   * Convert a note to Markdown format
   */
  private static noteToMarkdown(note: Note): string {
    const lines: string[] = []

    // Title
    lines.push(`# ${note.title}`)
    lines.push('')

    // Metadata
    lines.push('---')
    lines.push(`Created: ${new Date(note.createdAt).toISOString()}`)
    lines.push(`Updated: ${new Date(note.updatedAt).toISOString()}`)
    if (note.tags.length > 0) {
      lines.push(`Tags: ${note.tags.join(', ')}`)
    }
    lines.push('---')
    lines.push('')

    // Content
    lines.push(note.content)

    // Linked notes
    if (note.linkedNotes.length > 0) {
      lines.push('')
      lines.push('## Linked Notes')
      note.linkedNotes.forEach(id => {
        const linkedNote = CachedStorageService.getNote(id)
        if (linkedNote) {
          lines.push(`- [[${linkedNote.title}]]`)
        }
      })
    }

    return lines.join('\n')
  }

  /**
   * Import notes from a JSON file
   * @param file - The file to import
   * @param strategy - How to handle duplicates: 'merge' or 'skip'
   * @returns Promise with import results
   */
  static async importFromJSON(
    file: File,
    strategy: 'merge' | 'skip' = 'skip'
  ): Promise<{ imported: number; skipped: number; errors: string[] }> {
    const results = {
      imported: 0,
      skipped: 0,
      errors: [] as string[],
    }

    try {
      const text = await file.text()
      const data = JSON.parse(text) as NoteExport

      // Validate structure
      if (!data.notes || !Array.isArray(data.notes)) {
        throw new Error('Invalid export file format: missing notes array')
      }

      const existingNotes = CachedStorageService.getAllNotes()
      const existingIds = new Set(existingNotes.map(n => n.id))

      const notesToAdd: Note[] = []

      for (const note of data.notes) {
        // Validate note structure
        if (!this.isValidNote(note)) {
          const noteId = (note as { id?: string })?.id || 'unknown'
          results.errors.push(`Invalid note structure: ${noteId}`)
          continue
        }

        // Handle duplicates
        if (existingIds.has(note.id)) {
          if (strategy === 'skip') {
            results.skipped++
            continue
          } else {
            // Merge: update existing note
            CachedStorageService.updateNote(note.id, note)
            results.imported++
          }
        } else {
          notesToAdd.push(note)
          results.imported++
        }
      }

      // Add new notes (use StorageService for bulk operation to bypass debouncing)
      if (notesToAdd.length > 0) {
        const allNotes = [...existingNotes, ...notesToAdd]
        StorageService.saveNotes(allNotes)
        // Refresh cache after bulk import
        CachedStorageService.refreshCache()
      }

      return results
    } catch (error) {
      if (error instanceof Error) {
        results.errors.push(error.message)
      } else {
        results.errors.push('Unknown error during import')
      }
      return results
    }
  }

  /**
   * Validate note structure
   */
  private static isValidNote(note: unknown): note is Note {
    if (!note || typeof note !== 'object') return false

    const n = note as Record<string, unknown>

    return (
      typeof n.id === 'string' &&
      typeof n.title === 'string' &&
      typeof n.content === 'string' &&
      Array.isArray(n.tags) &&
      typeof n.createdAt === 'number' &&
      typeof n.updatedAt === 'number' &&
      Array.isArray(n.linkedNotes) &&
      Array.isArray(n.backlinks)
    )
  }

  /**
   * Trigger file download
   */
  private static downloadFile(url: string, filename: string): void {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }
}
