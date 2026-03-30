# NoteForge

A powerful, performant note-taking application built with React, TypeScript, and Vite.

## Features

### ✨ Core Features
- **Rich Text Editor** - Create and edit notes with a clean, distraction-free interface
- **Note Linking** - Link notes together with wiki-style `[[Note Title]]` syntax
- **Tagging System** - Organize notes with tags
- **Pin Notes** - Keep important notes at the top
- **Custom Ordering** - Drag and drop to reorder notes
- **Import/Export** - Backup and restore notes as JSON

### 🔍 Advanced Search & Filtering (NEW)
- **Full-Text Search** - Search across note titles and content
- **Date Range Filtering** - Filter notes by modified date
- **Tag Filtering** - Quick filter by tags
- **Saved Searches** - Save frequently used search queries
- **Search History** - Automatically tracks recent searches
- **Smart Suggestions** - Get search suggestions based on history and tags

See [ADVANCED-SEARCH.md](./ADVANCED-SEARCH.md) for detailed documentation.

### ⚡ Performance
- **Caching** - Smart caching for instant load times
- **Virtual Scrolling** - Smooth performance with 1000+ notes
- **Debounced Saves** - Efficient auto-save with debouncing
- **Optimized Filtering** - Fast search with result caching

### 🎨 User Experience
- **Dark Mode** - Easy on the eyes (coming soon)
- **Keyboard Shortcuts** - Efficient navigation and editing
- **Responsive Design** - Works on desktop and mobile
- **Auto-Save** - Never lose your work

### ☁️ Cloud Sync
- **Real-time Sync** - Sync notes across devices
- **Conflict Resolution** - Smart merge handling
- **Offline Support** - Work offline, sync later

### 📊 Analytics
- **Performance Dashboard** - Monitor app performance
- **Note Statistics** - Track your writing progress

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + N` | Create new note |
| `Ctrl/Cmd + S` | Save (auto-save is enabled) |
| `Ctrl/Cmd + F` | Focus search |
| `Ctrl/Cmd + ,` | Open settings |
| `Ctrl/Cmd + Shift + B` | Toggle sidebar |
| `Ctrl/Cmd + Shift + P` | Performance dashboard |
| `Escape` | Clear search / Close modals |

See [SHORTCUTS.md](./SHORTCUTS.md) for complete list.

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical architecture and design decisions
- [ADVANCED-SEARCH.md](./ADVANCED-SEARCH.md) - Advanced search features documentation
- [PERFORMANCE.md](./PERFORMANCE.md) - Performance optimization details
- [SHORTCUTS.md](./SHORTCUTS.md) - Complete keyboard shortcuts reference
- [DARK-MODE-VERIFICATION.md](./DARK-MODE-VERIFICATION.md) - Dark mode implementation
- [CLOUD-SYNC-TEST.md](./CLOUD-SYNC-TEST.md) - Cloud sync testing guide

## Testing

### Advanced Search Test

Open `test-advanced-search.html` in your browser to test all search features:

```bash
open test-advanced-search.html
```

Or visit http://localhost:5173/test-advanced-search.html when dev server is running.

### Performance Test

Generate test notes:
1. Open Performance Dashboard (`Ctrl/Cmd + Shift + P`)
2. Click "Generate Test Notes"
3. Choose quantity (10, 100, or 1000 notes)
4. Test search and filtering performance

## Tech Stack

- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS
- **LocalStorage** - Client-side data persistence

## Project Structure

```
src/
├── components/
│   ├── Editor/         # Note editor components
│   ├── Layout/         # Layout and sidebar
│   ├── Search/         # Advanced search UI
│   ├── Settings/       # Settings modal
│   ├── Share/          # Note sharing
│   ├── CloudSync/      # Cloud sync UI
│   └── Performance/    # Performance dashboard
├── services/
│   ├── CachedStorageService.ts  # Optimized storage with caching
│   ├── SearchService.ts         # Search functionality
│   ├── CloudSyncService.ts      # Cloud synchronization
│   ├── SettingsService.ts       # App settings
│   └── PerformanceService.ts    # Performance monitoring
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── App.tsx             # Main app component
└── main.tsx            # App entry point
```

## Storage

All data is stored in browser LocalStorage:

- `noteforge-notes` - Note content and metadata
- `noteforge-sort-order` - Sort preference
- `noteforge-saved-searches` - Saved search queries
- `noteforge-search-history` - Recent searches
- `noteforge-settings` - App settings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT

## Acknowledgments

Built with React, TypeScript, and Vite.
