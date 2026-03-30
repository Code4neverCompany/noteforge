# NoteForge Architecture

## Project Overview

**NoteForge** is a Personal Knowledge Management (PKM) application designed to help users organize, search, and link notes effectively. It's a modern web-based alternative to Obsidian, focusing on privacy-first, local-first note taking.

**MVP Scope:** 2 weeks
**Target Users:** Knowledge workers, researchers, students, writers
**Market Validation:** Obsidian generates $1M+ ARR; strong demand for PKM tools

## Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety and developer experience
- **Vite 8** - Fast build tool and dev server (~300ms builds)
- **TailwindCSS** - Utility-first CSS framework
- **Vitest** - Unit testing framework
- **PostCSS** - CSS processing

### Build & Development
- **Node.js** - Runtime
- **npm** - Package management
- **GitHub Actions** - CI/CD pipeline

### Storage & Data
- **Browser LocalStorage** - Client-side note persistence (MVP)
- **IndexedDB** - Future: For full-text search and large datasets
- **JSON** - Note data format

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    NoteForge App                        │
├─────────────────────────────────────────────────────────┤
│  UI Layer (React Components)                            │
│  ├── EditorView      (Note editing UI)                  │
│  ├── NoteListView    (List all notes)                   │
│  ├── SearchView      (Search & filter)                  │
│  └── SettingsView    (User preferences)                 │
├─────────────────────────────────────────────────────────┤
│  State Management (React Context + Hooks)               │
│  ├── NotesContext    (Note CRUD operations)             │
│  ├── SearchContext   (Search state)                     │
│  └── UIContext       (UI theme & layout)                │
├─────────────────────────────────────────────────────────┤
│  Services Layer                                         │
│  ├── StorageService  (LocalStorage/IndexedDB)           │
│  ├── SearchService   (Full-text search)                 │
│  └── LinkingService  (Note linking & backlinks)         │
├─────────────────────────────────────────────────────────┤
│  Browser APIs                                           │
│  ├── LocalStorage    (Sync persistence)                 │
│  └── IndexedDB       (Async persistence)                │
└─────────────────────────────────────────────────────────┘
```

## Data Model

### Note Document
```typescript
interface Note {
  id: string;                    // UUID
  title: string;                 // Note title
  content: string;               // Markdown content
  tags: string[];                // Tag system
  createdAt: number;             // Timestamp
  updatedAt: number;             // Timestamp
  linkedNotes: string[];         // IDs of linked notes
  backlinks: string[];           // IDs of notes that link here
}
```

### Search Index
```typescript
interface SearchIndex {
  noteId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}
```

## MVP Features (2-week scope)

### Phase 1: Core Note Management
- [x] Create new notes
- [x] Edit existing notes
- [x] Delete notes (with confirmation)
- [x] List all notes with timestamps
- [x] Search notes by title/content
- [ ] Tag system for organization

### Phase 2: Linking & References
- [ ] Link between notes (markdown links)
- [ ] Auto-generate backlinks
- [ ] View note relationships

### Phase 3: UI Polish
- [ ] Dark mode toggle
- [ ] Responsive mobile layout
- [ ] Note preview pane
- [ ] Quick navigation

### Phase 4: Storage & Sync (Post-MVP)
- [ ] IndexedDB full-text search
- [ ] Cloud sync (optional)
- [ ] Export as Markdown
- [ ] Import from other tools

## Component Structure

```
src/
├── components/
│   ├── Editor/
│   │   ├── Editor.tsx         (Main editor component)
│   │   ├── Toolbar.tsx        (Edit toolbar)
│   │   └── Editor.css
│   ├── NoteList/
│   │   ├── NoteList.tsx       (List of notes)
│   │   ├── NoteItem.tsx       (Single note item)
│   │   └── NoteList.css
│   ├── SearchBar/
│   │   ├── SearchBar.tsx      (Search input)
│   │   └── SearchBar.css
│   └── Layout/
│       ├── Layout.tsx         (Main layout)
│       └── Sidebar.tsx        (Sidebar nav)
├── hooks/
│   ├── useNotes.ts            (Note management)
│   ├── useSearch.ts           (Search logic)
│   └── useLocalStorage.ts     (Storage abstraction)
├── services/
│   ├── StorageService.ts      (LocalStorage/IndexedDB)
│   ├── SearchService.ts       (Search implementation)
│   └── NoteService.ts         (Note CRUD)
├── contexts/
│   ├── NotesContext.tsx       (Notes state)
│   ├── SearchContext.tsx      (Search state)
│   └── UIContext.tsx          (UI preferences)
├── types/
│   ├── Note.ts               (Type definitions)
│   └── index.ts
├── App.tsx
├── App.css
├── index.css                  (Tailwind)
└── main.tsx
```

## State Management Strategy

### Context API + Hooks
- **NotesContext**: Manages note CRUD, current note, note list
- **SearchContext**: Manages search query, search results, filters
- **UIContext**: Manages theme, sidebar state, modal states

### Local State
- Component-level state for form inputs, temporary UI state
- Use hooks (useState, useEffect) for local management

### Storage
- Persist notes to LocalStorage on every change
- Implement debounced writes for performance
- Future: Implement IndexedDB for large datasets

## Performance Considerations

### Build Optimization
- **Current:** 331ms Vite build, 60.66 KB gzipped JS
- **Target:** < 500ms builds, < 100 KB gzipped (with features)
- **Strategy:**
  - Tree-shake unused Tailwind utilities
  - Lazy-load note editor only when needed
  - Implement code splitting for feature pages

### Runtime Performance
- **Rendering:** React.memo for note lists, virtual scrolling for 1000+ notes
- **Search:** Debounce search input, implement search indexing
- **Storage:** Batch localStorage updates, use IndexedDB for async operations

## CI/CD Pipeline

### GitHub Actions Workflow
1. **Lint:** ESLint + TypeScript strict mode
2. **Build:** Vite production build
3. **Test:** Vitest with coverage thresholds
4. **Deploy:** GitHub Pages deployment on main branch

### Branch Protection
- Require passing checks before merge
- Require PR review (future)
- Enforce conventional commits (future)

## Development Workflow

### Local Development
```bash
npm run dev          # Start dev server (Vite)
npm run build        # Production build
npm run lint         # ESLint + TypeScript
npm run test         # Run tests
npm run test:watch   # Watch mode
```

### Git Workflow
- Feature branches: `feature/note-linking`
- Bugfix branches: `fix/search-performance`
- Commit convention: Conventional Commits
- PR review before merge to main

## Testing Strategy

### Unit Tests
- **Services:** StorageService, SearchService, NoteService
- **Hooks:** useNotes, useSearch, useLocalStorage
- **Utilities:** Date formatting, string parsing

### Integration Tests
- Note CRUD workflow
- Search + filter workflow
- Linking notes workflow

### Coverage Targets
- Services: 100% coverage
- Hooks: 80%+ coverage
- Components: 60%+ coverage
- Overall: 75%+ coverage

## Future Architecture Considerations

### Post-MVP Features
1. **Real-time Collaboration**
   - Integrate Yjs for CRDT-based sync
   - WebSocket for live updates

2. **Rich Media Support**
   - Image/attachment uploads
   - Embedded content (videos, embeds)
   - Code highlighting

3. **Advanced Search**
   - Full-text search with IndexedDB
   - Filter by date range, tags, note type
   - Saved searches

4. **Sync & Export**
   - Sync to cloud storage (Dropbox, iCloud)
   - Export as PDF, HTML, Markdown
   - Import from Notion, Obsidian

5. **Plugin System**
   - Custom commands
   - Theme customization
   - Data source integrations

## Tech Decisions Rationale

| Decision | Alternative | Why We Chose |
|----------|-----------|------|
| React | Vue/Svelte | Team familiarity from NebulaDash; larger ecosystem |
| Vite | Webpack/Rollup | 3x faster builds; modern, zero-config setup |
| TailwindCSS | CSS-in-JS | Rapid UI development; consistent design system |
| LocalStorage | SQLite/Firebase | MVP simplicity; no backend required |
| Vitest | Jest | Faster, modern, ESM-native testing |
| TypeScript | JavaScript | Type safety; refactoring confidence; IDE support |

## Performance Baseline (MVP)

| Metric | Value | Target |
|--------|-------|--------|
| Build time | 331ms | < 500ms |
| JS Bundle (gzipped) | 60.66 KB | < 100 KB |
| First Contentful Paint | TBD | < 1s |
| Time to Interactive | TBD | < 2s |
| Lighthouse Score | TBD | > 90 |

## Deployment

### GitHub Pages
- Automatic deployment on push to main
- URL: `https://code4nevercompany.github.io/noteforge/`
- Custom domain support (future)

### Build Process
1. Run tests
2. Build production bundle
3. Deploy to gh-pages branch
4. GitHub Pages serves static files

## Success Criteria

✅ All MVP features working
✅ Tests passing (75%+ coverage)
✅ Zero console errors/warnings
✅ Build < 500ms
✅ Bundle < 100 KB gzipped
✅ Ready for Software Engineer handoff

---

**Last Updated:** 2026-03-30
**Status:** In Progress (CTO Setting up foundation)
**Next Phase:** Software Engineer feature implementation
