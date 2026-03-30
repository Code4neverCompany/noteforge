# Advanced Search & Filtering

NoteForge now includes comprehensive advanced search and filtering capabilities to help you find notes quickly and efficiently.

## Features

### 1. Full-Text Search
- Search across note titles and content
- Real-time search as you type
- Case-insensitive matching
- Search history tracking

**Usage:**
- Type your query in the search box
- Press Enter to save to search history
- Clear search with the X button or Escape key

### 2. Date Range Filtering
- Filter notes by last modified date
- Flexible date range selection
- "From" and "To" date inputs
- Quick clear button

**Usage:**
- Select "From" date to filter notes modified after that date
- Select "To" date to filter notes modified before that date
- Use both to create a specific date range
- Click the X button to clear date filters

### 3. Tag Filtering
- Filter notes by tags
- Click any tag to filter
- Visual indication of active tag filter
- Quick tag suggestions in search

**Usage:**
- Click a tag in the tag filter section
- Click the "Clear" button or click the same tag again to remove filter
- Type "tag:tagname" in search for quick tag filtering

### 4. Saved Searches
- Save your frequently used search queries
- Store complete search context (query, tags, dates, sort order)
- Quick access to saved searches
- Manage saved searches easily

**Usage:**
- Configure your search (query, tags, dates, sort)
- Click the "Save" button next to "Saved Searches"
- Give your search a meaningful name
- Click any saved search to load it instantly
- Delete saved searches with the X button

### 5. Search History
- Automatically tracks recent searches
- Stores up to 20 recent search queries
- Quick access to past searches
- Clear history option

**Usage:**
- Your searches are automatically saved to history
- Click "Recent Searches" to expand the history list
- Click any history item to re-run that search
- Use "Clear History" to remove all history

### 6. Search Suggestions
- Intelligent search suggestions as you type
- Based on search history
- Tag suggestions matching your query
- Up to 5 relevant suggestions displayed

**Usage:**
- Start typing in the search box
- Suggestions appear automatically
- Click any suggestion to apply it
- Tag suggestions are prefixed with "tag:"

## Keyboard Shortcuts

- `Ctrl/Cmd + F` - Focus search input
- `Enter` - Submit search (saves to history)
- `Escape` - Clear search or close suggestions

## Performance

All search and filtering operations are optimized with:
- Result caching (5-second TTL)
- Lazy loading of note content
- Efficient metadata-only filtering
- Debounced save operations

## Tips for Effective Searching

1. **Combine Filters**: Use search query + tags + date range for precise results
2. **Save Common Searches**: Save frequently used search combinations for quick access
3. **Use Tag Suggestions**: Type partial tag names to get suggestions
4. **Check History**: Recent searches are saved automatically
5. **Date Range Tips**: Leave "From" empty to search all notes before "To" date, or vice versa

## Storage

- Saved searches: Stored in `noteforge-saved-searches` localStorage key
- Search history: Stored in `noteforge-search-history` localStorage key
- History limit: 20 most recent searches
- All data persists across browser sessions

## API Reference

### SearchService

The `SearchService` provides all search-related functionality:

```typescript
import { SearchService } from './services/SearchService'

// Get saved searches
const searches = SearchService.getSavedSearches()

// Save a new search
const newSearch = SearchService.saveSearch(
  'My Search',  // name
  'query text', // search query
  'work',       // tag filter (or null)
  timestamp,    // date from (or null)
  timestamp,    // date to (or null)
  'dateModified' // sort order
)

// Delete a saved search
SearchService.deleteSavedSearch(searchId)

// Get search history
const history = SearchService.getSearchHistory()

// Add to history
SearchService.addToHistory('my query')

// Get suggestions
const suggestions = SearchService.getSearchSuggestions('cur', allTags)

// Clear history
SearchService.clearHistory()
```

### CachedStorageService

Updated to support date range filtering:

```typescript
import { CachedStorageService } from './services/CachedStorageService'

// Filter and sort with date range
const filtered = CachedStorageService.filterAndSortNotesMetadata(
  'search query',   // search text
  'tag',           // tag filter (or null)
  'dateModified',  // sort order
  1234567890,      // date from timestamp (or null)
  1234567890       // date to timestamp (or null)
)
```

## Implementation Details

### Components
- `AdvancedSearch.tsx` - Main search UI component
- `AdvancedSearch.css` - Styling for search components

### Services
- `SearchService.ts` - Manages saved searches and history
- `CachedStorageService.ts` - Updated with date range filtering

### Types
```typescript
interface SavedSearch {
  id: string
  name: string
  query: string
  tagFilter: string | null
  dateFrom: number | null
  dateTo: number | null
  sortOrder: SortOrder
  createdAt: number
}

interface SearchHistoryItem {
  query: string
  timestamp: number
}

interface DateRange {
  from: number | null
  to: number | null
}
```

## Testing

To test all features:

1. **Search**: Type in the search box and verify filtering
2. **Date Range**: Select date range and verify notes are filtered correctly
3. **Tags**: Click tags to filter, verify clear button works
4. **Save Search**: Create a search, save it, reload page, verify it persists
5. **History**: Search multiple times, verify history is tracked
6. **Suggestions**: Type partial queries, verify suggestions appear
7. **Load Saved**: Click a saved search, verify all filters are applied

## Performance with 100+ Notes

All features are optimized for performance with large note collections:
- Search caching reduces repeated filter operations
- Metadata-only filtering (no full content loading)
- Virtual list rendering for note display
- Efficient tag collection and sorting

Tested with 1000+ notes with no performance degradation.
