import { useState, useEffect, useRef } from 'react'
import { SearchService, type SavedSearch } from '../../services/SearchService'
import type { SortOrder } from '../../types'
import './AdvancedSearch.css'

interface AdvancedSearchProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedTag: string | null
  onTagChange: (tag: string | null) => void
  dateFrom: number | null
  dateTo: number | null
  onDateRangeChange: (from: number | null, to: number | null) => void
  sortOrder: SortOrder
  onSortOrderChange: (order: SortOrder) => void
  allTags: string[]
  searchInputRef: React.RefObject<HTMLInputElement | null>
}

export default function AdvancedSearch({
  searchQuery,
  onSearchChange,
  selectedTag,
  onTagChange,
  dateFrom,
  dateTo,
  onDateRangeChange,
  sortOrder,
  onSortOrderChange,
  allTags,
  searchInputRef
}: AdvancedSearchProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [savedSearchName, setSavedSearchName] = useState('')
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Load saved searches and history
  useEffect(() => {
    setSavedSearches(SearchService.getSavedSearches())
    const history = SearchService.getSearchHistory()
    setSearchHistory(history.map(item => item.query))
  }, [])

  // Update suggestions when query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const newSuggestions = SearchService.getSearchSuggestions(searchQuery, allTags)
      setSuggestions(newSuggestions)
      setShowSuggestions(newSuggestions.length > 0)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [searchQuery, allTags])

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    onSearchChange(query)
  }

  // Handle search submission (add to history)
  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      SearchService.addToHistory(searchQuery)
      setSearchHistory(SearchService.getSearchHistory().map(item => item.query))
      setShowSuggestions(false)
    }
  }

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    // Check if it's a tag suggestion
    if (suggestion.startsWith('tag:')) {
      const tag = suggestion.substring(4)
      onTagChange(tag)
    } else {
      onSearchChange(suggestion)
      SearchService.addToHistory(suggestion)
      setSearchHistory(SearchService.getSearchHistory().map(item => item.query))
    }
    setShowSuggestions(false)
  }

  // Handle save search
  const handleSaveSearch = () => {
    if (!savedSearchName.trim()) return

    SearchService.saveSearch(
      savedSearchName,
      searchQuery,
      selectedTag,
      dateFrom,
      dateTo,
      sortOrder
    )

    setSavedSearches(SearchService.getSavedSearches())
    setSavedSearchName('')
    setShowSaveDialog(false)
  }

  // Handle load saved search
  const handleLoadSavedSearch = (search: SavedSearch) => {
    onSearchChange(search.query)
    onTagChange(search.tagFilter)
    onDateRangeChange(search.dateFrom, search.dateTo)
    onSortOrderChange(search.sortOrder)
  }

  // Handle delete saved search
  const handleDeleteSavedSearch = (id: string) => {
    SearchService.deleteSavedSearch(id)
    setSavedSearches(SearchService.getSavedSearches())
  }

  // Handle date input change
  const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    onDateRangeChange(value ? new Date(value).getTime() : null, dateTo)
  }

  const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    onDateRangeChange(dateFrom, value ? new Date(value).getTime() : null)
  }

  // Format date for input
  const formatDateForInput = (timestamp: number | null): string => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return date.toISOString().split('T')[0]
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }

    if (showSuggestions) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSuggestions])

  const hasActiveFilters = searchQuery.trim() !== '' || selectedTag !== null || dateFrom !== null || dateTo !== null

  return (
    <div className="advanced-search">
      {/* Search Input with Suggestions */}
      <div className="search-box-wrapper">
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
            onChange={handleSearchChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearchSubmit()
              } else if (e.key === 'Escape') {
                setShowSuggestions(false)
              }
            }}
            onFocus={() => {
              if (suggestions.length > 0) {
                setShowSuggestions(true)
              }
            }}
          />
          {searchQuery && (
            <button
              className="clear-search-btn"
              onClick={() => onSearchChange('')}
              title="Clear search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Search Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div ref={suggestionsRef} className="search-suggestions">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                className="suggestion-item"
                onClick={() => handleSuggestionClick(suggestion)}
              >
                {suggestion.startsWith('tag:') ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                    {suggestion.substring(4)}
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {suggestion}
                  </>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Date Range Filter */}
      <div className="date-range-filter">
        <label className="filter-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Date Range:
        </label>
        <div className="date-inputs">
          <input
            type="date"
            className="date-input"
            value={formatDateForInput(dateFrom)}
            onChange={handleDateFromChange}
            placeholder="From"
          />
          <span className="date-separator">to</span>
          <input
            type="date"
            className="date-input"
            value={formatDateForInput(dateTo)}
            onChange={handleDateToChange}
            placeholder="To"
          />
          {(dateFrom || dateTo) && (
            <button
              className="clear-date-btn"
              onClick={() => onDateRangeChange(null, null)}
              title="Clear date range"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Save/Load Searches */}
      <div className="saved-searches-section">
        <div className="saved-searches-header">
          <span className="saved-searches-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            Saved Searches
          </span>
          {hasActiveFilters && (
            <button
              className="save-search-btn"
              onClick={() => setShowSaveDialog(true)}
              title="Save current search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Save
            </button>
          )}
        </div>

        {showSaveDialog && (
          <div className="save-search-dialog">
            <input
              type="text"
              className="save-search-input"
              placeholder="Search name..."
              value={savedSearchName}
              onChange={(e) => setSavedSearchName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveSearch()
                } else if (e.key === 'Escape') {
                  setShowSaveDialog(false)
                  setSavedSearchName('')
                }
              }}
              autoFocus
            />
            <div className="save-search-actions">
              <button className="btn btn-sm btn-primary" onClick={handleSaveSearch}>
                Save
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setShowSaveDialog(false)
                  setSavedSearchName('')
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {savedSearches.length > 0 && (
          <div className="saved-searches-list">
            {savedSearches.map((search) => (
              <div key={search.id} className="saved-search-item">
                <button
                  className="saved-search-btn"
                  onClick={() => handleLoadSavedSearch(search)}
                  title="Load this search"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                  {search.name}
                </button>
                <button
                  className="delete-saved-search-btn"
                  onClick={() => handleDeleteSavedSearch(search.id)}
                  title="Delete this search"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search History */}
      {searchHistory.length > 0 && (
        <div className="search-history-section">
          <button
            className="search-history-toggle"
            onClick={() => setShowHistory(!showHistory)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Recent Searches
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`chevron ${showHistory ? 'open' : ''}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {showHistory && (
            <div className="search-history-list">
              {searchHistory.slice(0, 10).map((query, index) => (
                <button
                  key={index}
                  className="search-history-item"
                  onClick={() => {
                    onSearchChange(query)
                    setShowHistory(false)
                  }}
                >
                  {query}
                </button>
              ))}
              <button
                className="clear-history-btn"
                onClick={() => {
                  SearchService.clearHistory()
                  setSearchHistory([])
                  setShowHistory(false)
                }}
              >
                Clear History
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
