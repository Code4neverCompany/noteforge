import type { Note, SortOrder } from '../types'
import { LinkParser } from '../utils/LinkParser'
import { PerformanceService } from './PerformanceService'

const STORAGE_KEY = 'noteforge-notes'
const SORT_PREFERENCE_KEY = 'noteforge-sort-order'

/**
 * Note metadata for list display (without full content)
 */
export interface NoteMetadata {
  id: string
  title: string
  tags: string[]
  createdAt: number
  updatedAt: number
  pinned?: boolean
  customOrder?: number
  linkedNotes: string[]
  backlinks: string[]
  contentPreview?: string // First 100 chars
}

/**
 * Cache for search results
 */
interface SearchCache {
  query: string
  tagFilter: string | null
  dateFrom: number | null
  dateTo: number | null
  sortOrder: SortOrder
  results: NoteMetadata[]
  timestamp: number
}

/**
 * Optimized StorageService with caching and lazy loading
 */
class CachedStorageServiceClass {
  private notesCache: Note[] | null = null
  private metadataCache: Map<string, NoteMetadata> = new Map()
  private searchCache: SearchCache | null = null
  private saveTimeout: ReturnType<typeof setTimeout> | null = null
  private readonly SEARCH_CACHE_TTL = 5000 // 5 seconds
  private readonly SAVE_DEBOUNCE_MS = 300 // 300ms debounce

  /**
   * Get all notes (with caching)
   */
  getAllNotes(): Note[] {
    const startTime = PerformanceService.startTimer()

    if (this.notesCache === null) {
      try {
        const data = localStorage.getItem(STORAGE_KEY)
        if (!data) {
          this.notesCache = []
        } else {
          this.notesCache = JSON.parse(data) as Note[]
        }
        PerformanceService.endTimer(startTime, 'getAllNotes (cache miss)', {
          count: this.notesCache.length
        })
      } catch (error) {
        console.error('Failed to load notes from localStorage:', error)
        this.notesCache = []
      }
    } else {
      PerformanceService.endTimer(startTime, 'getAllNotes (cache hit)', {
        count: this.notesCache.length
      })
    }

    return this.notesCache
  }

  /**
   * Get all note metadata (lightweight for lists)
   */
  getAllNotesMetadata(): NoteMetadata[] {
    const startTime = PerformanceService.startTimer()

    const notes = this.getAllNotes()
    const metadata = notes.map(note => this.getNoteMetadata(note))

    PerformanceService.endTimer(startTime, 'getAllNotesMetadata', {
      count: metadata.length
    })

    return metadata
  }

  /**
   * Convert note to metadata (without full content)
   */
  private getNoteMetadata(note: Note): NoteMetadata {
    // Check cache first
    if (this.metadataCache.has(note.id)) {
      const cached = this.metadataCache.get(note.id)!
      // Verify cache is still valid
      if (cached.updatedAt === note.updatedAt) {
        return cached
      }
    }

    // Create metadata
    const metadata: NoteMetadata = {
      id: note.id,
      title: note.title,
      tags: note.tags,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      pinned: note.pinned,
      customOrder: note.customOrder,
      linkedNotes: note.linkedNotes,
      backlinks: note.backlinks,
      contentPreview: note.content.slice(0, 100)
    }

    // Update cache
    this.metadataCache.set(note.id, metadata)

    return metadata
  }

  /**
   * Get single note by ID (lazy load full content)
   */
  getNote(id: string): Note | null {
    const startTime = PerformanceService.startTimer()

    const notes = this.getAllNotes()
    const note = notes.find(note => note.id === id) || null

    PerformanceService.endTimer(startTime, 'getNote', { found: !!note })

    return note
  }

  /**
   * Save notes with debouncing
   */
  private saveNotesDebounced(notes: Note[]): void {
    this.notesCache = notes

    // Clear existing timeout
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
    }

    // Set new timeout
    this.saveTimeout = setTimeout(() => {
      this.saveNotesImmediate(notes)
    }, this.SAVE_DEBOUNCE_MS)
  }

  /**
   * Save notes immediately (bypass debounce)
   */
  private saveNotesImmediate(notes: Note[]): void {
    const startTime = PerformanceService.startTimer()

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
      PerformanceService.endTimer(startTime, 'saveNotes', { count: notes.length })
      this.invalidateSearchCache()
    } catch (error) {
      console.error('Failed to save notes to localStorage:', error)
      throw new Error('Failed to save notes. Storage might be full.')
    }
  }

  /**
   * Add note
   */
  addNote(note: Note): void {
    const notes = this.getAllNotes()
    notes.push(note)
    this.saveNotesDebounced(notes)
    this.invalidateMetadataCache(note.id)
  }

  /**
   * Update note
   */
  updateNote(id: string, updates: Partial<Note>): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === id)
    if (index !== -1) {
      notes[index] = { ...notes[index], ...updates, updatedAt: Date.now() }
      this.saveNotesDebounced(notes)
      this.invalidateMetadataCache(id)

      // Update backlinks if content changed
      if (updates.content !== undefined) {
        this.computeBacklinks()
      }
    }
  }

  /**
   * Delete note
   */
  deleteNote(id: string): void {
    const notes = this.getAllNotes()
    const filtered = notes.filter(note => note.id !== id)
    this.notesCache = filtered
    this.saveNotesImmediate(filtered)
    this.invalidateMetadataCache(id)
    this.computeBacklinks()
  }

  /**
   * Toggle pin
   */
  togglePin(id: string): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === id)
    if (index !== -1) {
      notes[index] = { ...notes[index], pinned: !notes[index].pinned }
      this.saveNotesImmediate(notes)
      this.invalidateMetadataCache(id)
    }
  }

  /**
   * Update custom order
   */
  updateCustomOrder(noteId: string, newOrder: number): void {
    const notes = this.getAllNotes()
    const index = notes.findIndex(note => note.id === noteId)
    if (index !== -1) {
      notes[index] = { ...notes[index], customOrder: newOrder }
      this.saveNotesDebounced(notes)
      this.invalidateMetadataCache(noteId)
    }
  }

  /**
   * Get sort preference
   */
  getSortPreference(): SortOrder {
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

  /**
   * Set sort preference
   */
  setSortPreference(sortOrder: SortOrder): void {
    try {
      localStorage.setItem(SORT_PREFERENCE_KEY, sortOrder)
      this.invalidateSearchCache()
    } catch (error) {
      console.error('Failed to save sort preference:', error)
    }
  }

  /**
   * Sort notes metadata
   */
  sortNotesMetadata(metadata: NoteMetadata[], sortOrder: SortOrder): NoteMetadata[] {
    const startTime = PerformanceService.startTimer()

    const sorted = [...metadata].sort((a, b) => {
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

    PerformanceService.endTimer(startTime, 'sortNotesMetadata', { count: metadata.length })

    return [...pinned, ...unpinned]
  }

  /**
   * Filter notes with search caching
   */
  filterAndSortNotesMetadata(
    searchQuery: string,
    tagFilter: string | null,
    sortOrder: SortOrder,
    dateFrom: number | null = null,
    dateTo: number | null = null
  ): NoteMetadata[] {
    const startTime = PerformanceService.startTimer()

    // Check cache
    if (this.searchCache &&
        this.searchCache.query === searchQuery &&
        this.searchCache.tagFilter === tagFilter &&
        this.searchCache.dateFrom === dateFrom &&
        this.searchCache.dateTo === dateTo &&
        this.searchCache.sortOrder === sortOrder &&
        Date.now() - this.searchCache.timestamp < this.SEARCH_CACHE_TTL) {
      PerformanceService.endTimer(startTime, 'filterAndSort (cache hit)', {
        count: this.searchCache.results.length
      })
      return this.searchCache.results
    }

    // Get all metadata
    let metadata = this.getAllNotesMetadata()

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      metadata = metadata.filter(note => {
        const titleMatch = note.title.toLowerCase().includes(query)
        const previewMatch = note.contentPreview?.toLowerCase().includes(query)
        return titleMatch || previewMatch
      })
    }

    // Filter by tag
    if (tagFilter) {
      metadata = metadata.filter(note => note.tags.includes(tagFilter))
    }

    // Filter by date range
    if (dateFrom !== null) {
      metadata = metadata.filter(note => note.updatedAt >= dateFrom)
    }
    if (dateTo !== null) {
      // Add 24 hours to include the entire end date
      const endOfDay = dateTo + (24 * 60 * 60 * 1000)
      metadata = metadata.filter(note => note.updatedAt < endOfDay)
    }

    // Sort
    const results = this.sortNotesMetadata(metadata, sortOrder)

    // Cache results
    this.searchCache = {
      query: searchQuery,
      tagFilter,
      dateFrom,
      dateTo,
      sortOrder,
      results,
      timestamp: Date.now()
    }

    PerformanceService.endTimer(startTime, 'filterAndSort (cache miss)', {
      count: results.length
    })

    return results
  }

  /**
   * Get all tags
   */
  getAllTags(): string[] {
    const startTime = PerformanceService.startTimer()

    const metadata = this.getAllNotesMetadata()
    const tagsSet = new Set<string>()
    metadata.forEach(note => {
      note.tags.forEach(tag => tagsSet.add(tag))
    })

    const tags = Array.from(tagsSet).sort()

    PerformanceService.endTimer(startTime, 'getAllTags', { count: tags.length })

    return tags
  }

  /**
   * Find note by title
   */
  findNoteByTitle(title: string): Note | null {
    const notes = this.getAllNotes()
    return notes.find(note => note.title.toLowerCase() === title.toLowerCase()) || null
  }

  /**
   * Extract linked notes from content
   */
  private extractLinkedNotes(content: string): string[] {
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

  /**
   * Compute backlinks for all notes
   */
  computeBacklinks(): void {
    const startTime = PerformanceService.startTimer()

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

    this.saveNotesImmediate(notes)
    this.invalidateAllCaches()

    PerformanceService.endTimer(startTime, 'computeBacklinks', { count: notes.length })
  }

  /**
   * Clear all data
   */
  clearAll(): void {
    localStorage.removeItem(STORAGE_KEY)
    this.invalidateAllCaches()
  }

  /**
   * Invalidate all caches
   */
  private invalidateAllCaches(): void {
    this.notesCache = null
    this.metadataCache.clear()
    this.invalidateSearchCache()
  }

  /**
   * Invalidate metadata cache for a specific note
   */
  private invalidateMetadataCache(noteId: string): void {
    this.metadataCache.delete(noteId)
    this.invalidateSearchCache()
  }

  /**
   * Invalidate search cache
   */
  private invalidateSearchCache(): void {
    this.searchCache = null
  }

  /**
   * Force cache refresh
   */
  refreshCache(): void {
    this.invalidateAllCaches()
    this.getAllNotes() // Reload
  }

  /**
   * Get cache stats
   */
  getCacheStats(): {
    notesCached: boolean
    metadataCacheSize: number
    searchCached: boolean
  } {
    return {
      notesCached: this.notesCache !== null,
      metadataCacheSize: this.metadataCache.size,
      searchCached: this.searchCache !== null
    }
  }
}

export const CachedStorageService = new CachedStorageServiceClass()
