import type { SortOrder } from '../types'

const SAVED_SEARCHES_KEY = 'noteforge-saved-searches'
const SEARCH_HISTORY_KEY = 'noteforge-search-history'
const MAX_HISTORY_ITEMS = 20

export interface SavedSearch {
  id: string
  name: string
  query: string
  tagFilter: string | null
  dateFrom: number | null
  dateTo: number | null
  sortOrder: SortOrder
  createdAt: number
}

export interface SearchHistoryItem {
  query: string
  timestamp: number
}

export interface DateRange {
  from: number | null
  to: number | null
}

class SearchServiceClass {
  /**
   * Get all saved searches
   */
  getSavedSearches(): SavedSearch[] {
    try {
      const data = localStorage.getItem(SAVED_SEARCHES_KEY)
      if (!data) return []
      return JSON.parse(data) as SavedSearch[]
    } catch (error) {
      console.error('Failed to load saved searches:', error)
      return []
    }
  }

  /**
   * Save a new search
   */
  saveSearch(
    name: string,
    query: string,
    tagFilter: string | null,
    dateFrom: number | null,
    dateTo: number | null,
    sortOrder: SortOrder
  ): SavedSearch {
    const searches = this.getSavedSearches()
    const newSearch: SavedSearch = {
      id: crypto.randomUUID(),
      name,
      query,
      tagFilter,
      dateFrom,
      dateTo,
      sortOrder,
      createdAt: Date.now()
    }
    searches.push(newSearch)
    this.saveSavedSearches(searches)
    return newSearch
  }

  /**
   * Delete a saved search
   */
  deleteSavedSearch(id: string): void {
    const searches = this.getSavedSearches().filter(s => s.id !== id)
    this.saveSavedSearches(searches)
  }

  /**
   * Update a saved search
   */
  updateSavedSearch(id: string, updates: Partial<Omit<SavedSearch, 'id' | 'createdAt'>>): void {
    const searches = this.getSavedSearches()
    const index = searches.findIndex(s => s.id === id)
    if (index !== -1) {
      searches[index] = { ...searches[index], ...updates }
      this.saveSavedSearches(searches)
    }
  }

  /**
   * Save searches to localStorage
   */
  private saveSavedSearches(searches: SavedSearch[]): void {
    try {
      localStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(searches))
    } catch (error) {
      console.error('Failed to save searches:', error)
    }
  }

  /**
   * Get search history
   */
  getSearchHistory(): SearchHistoryItem[] {
    try {
      const data = localStorage.getItem(SEARCH_HISTORY_KEY)
      if (!data) return []
      return JSON.parse(data) as SearchHistoryItem[]
    } catch (error) {
      console.error('Failed to load search history:', error)
      return []
    }
  }

  /**
   * Add to search history
   */
  addToHistory(query: string): void {
    if (!query.trim()) return

    const history = this.getSearchHistory()

    // Remove duplicate if exists
    const filtered = history.filter(item => item.query !== query)

    // Add to beginning
    filtered.unshift({
      query,
      timestamp: Date.now()
    })

    // Limit size
    const limited = filtered.slice(0, MAX_HISTORY_ITEMS)

    this.saveSearchHistory(limited)
  }

  /**
   * Clear search history
   */
  clearHistory(): void {
    this.saveSearchHistory([])
  }

  /**
   * Save history to localStorage
   */
  private saveSearchHistory(history: SearchHistoryItem[]): void {
    try {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history))
    } catch (error) {
      console.error('Failed to save search history:', error)
    }
  }

  /**
   * Get search suggestions based on history and query
   */
  getSearchSuggestions(currentQuery: string, allTags: string[]): string[] {
    const suggestions: string[] = []
    const query = currentQuery.toLowerCase().trim()

    if (!query) {
      // If no query, show recent history
      const history = this.getSearchHistory()
      return history.slice(0, 5).map(item => item.query)
    }

    // Get matching history items
    const history = this.getSearchHistory()
    const matchingHistory = history
      .filter(item => item.query.toLowerCase().includes(query))
      .slice(0, 3)
      .map(item => item.query)

    suggestions.push(...matchingHistory)

    // Get matching tags
    const matchingTags = allTags
      .filter(tag => tag.toLowerCase().includes(query))
      .slice(0, 3)
      .map(tag => `tag:${tag}`)

    suggestions.push(...matchingTags)

    // Remove duplicates and limit
    return Array.from(new Set(suggestions)).slice(0, 5)
  }
}

export const SearchService = new SearchServiceClass()
