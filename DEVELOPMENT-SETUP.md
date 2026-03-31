# NoteForge Development Environment Setup Guide

**Last Updated:** 2026-03-31
**Status:** ✅ Ready for Phase 2 Development
**Target:** Help developers get productive quickly

---

## Quick Start (5 minutes)

### Prerequisites
- **Node.js:** 18.0 or higher
- **npm:** 9.0 or higher
- **Git:** 2.25 or higher
- **Git Credentials:** Configured for GitHub
- **Editor:** VS Code recommended (TypeScript support)

### Verify Prerequisites
```bash
node --version    # Should be v18.0+
npm --version     # Should be 9.0+
git --version     # Should be 2.25+
```

### Initial Setup
```bash
# 1. Clone the repository
git clone https://github.com/code4nevercompany/noteforge.git
cd noteforge

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Visit http://localhost:5173
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/noteforge/
  ➜  press h + enter to show help
```

---

## Development Workflow

### Daily Development

```bash
# 1. Pull latest changes
git pull origin main

# 2. Create feature branch (if not already created)
git checkout -b feature/your-feature-name

# 3. Start dev server
npm run dev

# 4. Make changes (auto-reload on save)

# 5. Test in browser
# Navigate to http://localhost:5173/noteforge/

# 6. Check for errors
npm run lint

# 7. Build for testing
npm run build

# 8. Commit changes
git add .
git commit -m "feat: your feature description"

# 9. Push and create PR
git push origin feature/your-feature-name
```

### Useful Commands

| Command | Purpose | Time |
|---------|---------|------|
| `npm run dev` | Start dev server (auto-reload) | Instant |
| `npm run build` | Production build to ./dist/ | ~30s |
| `npm run preview` | Preview production build | ~5s |
| `npm run lint` | Check code quality | ~10s |
| `npm run type-check` | TypeScript type checking | ~15s |

---

## Project Structure

```
noteforge/
├── src/
│   ├── components/          # React components
│   │   ├── Editor/         # Note editor
│   │   ├── Layout/         # Main layout
│   │   ├── Search/         # Search UI
│   │   ├── Settings/       # Settings modal
│   │   ├── Share/          # Share features
│   │   ├── CloudSync/      # Cloud sync UI
│   │   └── Performance/    # Performance dashboard
│   │
│   ├── services/            # Business logic
│   │   ├── CachedStorageService.ts    # Storage + caching
│   │   ├── SearchService.ts            # Search logic
│   │   ├── CloudSyncService.ts         # Cloud sync
│   │   ├── SettingsService.ts          # Settings management
│   │   ├── AnalyticsService.ts         # Analytics tracking
│   │   ├── PerformanceService.ts       # Performance monitoring
│   │   └── ProductionMonitoringService.ts # Error tracking
│   │
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
│
├── public/                  # Static assets
├── .github/
│   └── workflows/           # GitHub Actions CI/CD
├── dist/                    # Production build (generated)
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── vite.config.ts           # Vite build config
└── README.md                # Documentation
```

---

## Key Concepts

### Storage Layer (`CachedStorageService.ts`)

All data goes through the cached storage service:

```typescript
import { CachedStorageService } from './services/CachedStorageService'

// Add a note
const newNote = {
  id: crypto.randomUUID(),
  title: 'My Note',
  content: 'Note content',
  tags: ['tag1'],
  createdAt: Date.now(),
  updatedAt: Date.now(),
  linkedNotes: [],
  backlinks: []
}
CachedStorageService.addNote(newNote)

// Get all notes (cached)
const notes = CachedStorageService.getAllNotes()

// Get metadata only (faster for lists)
const metadata = CachedStorageService.getAllNotesMetadata()

// Search
const results = CachedStorageService.filterAndSortNotesMetadata(
  'search query',
  'optional-tag-filter',
  'dateModified' // or 'dateCreated' or 'title'
)
```

### Performance Tracking

Use the PerformanceService to track operation timing:

```typescript
import { PerformanceService } from './services/PerformanceService'

// Manual timing
const start = PerformanceService.startTimer()
// ... do something
PerformanceService.endTimer(start, 'my_operation', { notes: 100 })

// With function wrapper
PerformanceService.measure('operation_name', () => {
  // ... code to measure
})

// Check metrics
console.log(PerformanceService.getReport('my_operation'))
```

### Error Tracking

Production errors are automatically captured:

```typescript
// In browser console
ProductionMonitoringService.getHealthStatus()
ProductionMonitoringService.getMetricsSummary()
```

### Analytics

Track user events:

```typescript
import { AnalyticsService } from './services/AnalyticsService'

// Track custom event
AnalyticsService.trackEvent('my_event', { metadata: 'data' })

// Get metrics
const metrics = AnalyticsService.getMetrics()
console.log(metrics.totalNotes, metrics.mostUsedTags)
```

---

## Common Development Tasks

### Adding a New Feature

1. **Create feature branch**
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Add service logic** (if needed)
   ```typescript
   // src/services/MyService.ts
   export class MyService {
     static doSomething() { }
   }
   ```

3. **Create React component**
   ```typescript
   // src/components/MyComponent/MyComponent.tsx
   import { useState } from 'react'

   export function MyComponent() {
     return <div>My component</div>
   }
   ```

4. **Add to Layout** (if needed)
   ```typescript
   // src/components/Layout/Layout.tsx
   import { MyComponent } from '../MyComponent/MyComponent'

   // Add to render
   ```

5. **Test locally**
   ```bash
   npm run dev
   # Test in browser
   npm run lint
   npm run build
   ```

6. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: add my feature"
   git push origin feature/my-feature
   ```

### Fixing Performance Issues

1. **Profile in DevTools**
   ```
   Chrome DevTools → Performance tab → Record
   ```

2. **Check Performance Dashboard**
   ```
   Press Ctrl+Shift+P (or Cmd+Shift+P on Mac)
   ```

3. **Use Performance Service**
   ```typescript
   const report = PerformanceService.getReport()
   console.table(report)
   ```

4. **Check Health Status**
   ```javascript
   ProductionMonitoringService.getHealthStatus()
   ```

5. **Profile with Firefox Profiler**
   ```
   Tools → Browser Tools → Web Developer → Performance
   ```

### Adding TypeScript Types

1. **Update type definition**
   ```typescript
   // src/types/index.ts
   export interface MyType {
     id: string
     name: string
   }
   ```

2. **Use in component**
   ```typescript
   import type { MyType } from '../types'

   function MyComponent(props: MyType) { }
   ```

### Styling with Tailwind CSS

```typescript
// Use utility classes (no need to create CSS files)
<div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg shadow">
  <h2 className="text-xl font-bold text-gray-900">Title</h2>
  <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
    Click me
  </button>
</div>
```

See `tailwind.config.js` for theme customization.

---

## Testing & Quality

### Before Committing

```bash
# 1. Type check
npm run type-check

# 2. Lint
npm run lint

# 3. Build
npm run build

# 4. Preview
npm run preview
# Visit http://localhost:4173 and test manually
```

### Testing in Production Build

```bash
# Build for production
npm run build

# Preview build locally
npm run preview

# Then test at http://localhost:4173/noteforge/
```

### Manual Test Checklist

- [ ] Feature works as expected
- [ ] No console errors (press F12)
- [ ] Performance acceptable (check DevTools Performance tab)
- [ ] Mobile responsive (resize to 360px width)
- [ ] Dark mode works (Ctrl+Shift+D)
- [ ] Keyboard shortcuts work (if applicable)
- [ ] localStorage persists data

---

## Browser DevTools Tips

### Accessing Monitoring Data

```javascript
// Check health status
ProductionMonitoringService.getHealthStatus()

// Check metrics
ProductionMonitoringService.getMetricsSummary()

// Check analytics
AnalyticsService.getMetrics()
AnalyticsService.getAllEvents()

// View stored data
JSON.parse(localStorage.getItem('noteforge-notes'))

// Generate test data
const { TestDataGenerator } = window
const notes = TestDataGenerator.generateRealisticNotes(100)
```

### Performance Profiling

1. **Open DevTools** (F12)
2. **Performance tab**
3. **Record** (Ctrl+Shift+E)
4. **Perform action**
5. **Stop recording**
6. **Analyze flame chart**

### Network Debugging

1. **Network tab** in DevTools
2. **Check requests** (should be minimal)
3. **Check response times** (should be fast)
4. **Check bundle size** (should be <300KB gzipped)

---

## Git Workflow

### Branch Naming

```
feature/name         # New features
fix/name             # Bug fixes
docs/name            # Documentation
refactor/name        # Code refactoring
perf/name            # Performance improvements
test/name            # Tests or test data
chore/name           # Build, dependencies, etc.
```

### Commit Messages

```
feat: add markdown editor support
fix: resolve issue with note sync
docs: update development guide
perf: optimize virtual scrolling
test: add performance benchmark
```

### Pull Request Workflow

1. Create branch locally
2. Make changes and test
3. Push to GitHub
4. Create PR with description
5. Wait for code review
6. Address feedback
7. Merge when approved

---

## Troubleshooting

### Issue: Port 5173 already in use

```bash
# Find process using port
lsof -i :5173

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- --port 3000
```

### Issue: Dependencies not working

```bash
# Clear cache
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Issue: TypeScript errors in editor

```bash
# Restart TypeScript server
# VS Code: Ctrl+Shift+P → "Restart TypeScript"
```

### Issue: Build fails

```bash
# Check for errors
npm run lint
npm run type-check

# Clean and rebuild
npm run build
```

### Issue: Performance slow in development

```bash
# Development mode has overhead
# Use production build for testing
npm run build && npm run preview
```

---

## IDE Setup (VS Code Recommended)

### Recommended Extensions

1. **ES7+ React/Redux/React-Native snippets**
   - Author: dsznajder.es7-react-js-snippets

2. **TypeScript Vue Plugin**
   - Author: Vue

3. **Vite**
   - Author: antfu.vite

4. **Tailwind CSS IntelliSense**
   - Author: bradlc.vscode-tailwindcss

5. **ESLint**
   - Author: dbaeumer.vscode-eslint

6. **Prettier - Code formatter**
   - Author: esbenp.prettier-vscode

### VS Code Settings

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

## Phase 2 Development Notes

### For Markdown Editor (NEVA-45)

- Add markdown parsing library (remark or markdown-it)
- Implement live preview
- Add syntax highlighting (prismjs)
- Test bundle size impact
- Benchmark performance
- Code-split markdown editor for lazy loading

### For Quick Capture (NEVA-48)

- Add floating action button (FAB)
- Create modal component
- Implement keyboard shortcut (Ctrl+Alt+N)
- Test on mobile
- Consider accessibility

### For Cloud Sync (Phase 2b)

- Design sync API (see PHASE-2-INFRASTRUCTURE-PLANNING.md)
- Plan conflict resolution
- Add backend service integration
- Implement authentication
- Test offline scenarios

---

## Useful Resources

### Documentation
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [MDN Web Docs](https://developer.mozilla.org/)

### Tools
- [Can I Use](https://caniuse.com/) - Browser compatibility
- [Bundle Phobia](https://bundlephobia.com/) - Library size
- [React DevTools](https://react-devtools-tutorial.vercel.app/) - Browser extension

### Performance
- [Web Vitals](https://web.dev/vitals/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [WebPageTest](https://www.webpagetest.org/)

---

## Support & Questions

### Team Resources
- **CTO:** Architecture and infrastructure questions
- **PM/PO:** Feature prioritization and requirements
- **GitHub Issues:** Bug reports and feature requests

### Documentation
- README.md - Project overview
- ARCHITECTURE.md - System design
- PERFORMANCE.md - Performance details
- PHASE-2-INFRASTRUCTURE-PLANNING.md - Future roadmap

---

**Last Updated:** 2026-03-31
**Status:** ✅ Ready for Team
**Owner:** CTO
