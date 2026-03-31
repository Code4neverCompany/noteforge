# Testing & QA Strategy for Phase 2

**Status:** Planning Document
**Created:** 2026-03-31
**Owner:** CTO
**Target:** Phase 2 Development & Beyond

---

## Overview

This document outlines testing strategy, QA processes, and quality assurance procedures for Phase 2 development. Ensures code quality, performance, and stability as features are added.

---

## Current Quality Metrics (MVP)

### ✅ Baseline
- **Error Rate:** 0% (production)
- **Page Load:** 38ms (p50)
- **Code Coverage:** ~70% (PerformanceService, StorageService)
- **Bundle Size:** ~100KB gzipped
- **TypeScript:** Strict mode enabled
- **Linting:** ESLint rules enforced
- **Build Status:** Passing

### Quality Gates Passed
- ✅ All 49 features working
- ✅ No console errors in production
- ✅ Performance within SLOs
- ✅ localStorage working correctly
- ✅ Mobile responsive
- ✅ Dark mode functioning
- ✅ Cloud sync functioning

---

## Testing Strategy by Phase

### Phase 2a (Client-Side Features: Markdown, Quick Capture)

**Testing Focus:**
1. **Unit Tests** - Feature functionality
2. **Integration Tests** - Component interactions
3. **Performance Tests** - Bundle size, load time
4. **Accessibility Tests** - WCAG compliance
5. **Cross-browser Tests** - Chrome, Firefox, Safari, Edge

**Test Coverage Target:** 80%+

#### Unit Tests

```typescript
// Example: Markdown validation
describe('MarkdownEditor', () => {
  it('should parse markdown correctly', () => {
    const input = '**bold** *italic*'
    const output = parseMarkdown(input)
    expect(output).toContain('<strong>bold</strong>')
    expect(output).toContain('<em>italic</em>')
  })

  it('should sanitize dangerous HTML', () => {
    const input = '<script>alert("XSS")</script>'
    const output = parseMarkdown(input)
    expect(output).not.toContain('<script>')
  })

  it('should handle edge cases', () => {
    expect(parseMarkdown('')).toBe('')
    expect(parseMarkdown(null)).toBe('')
    expect(parseMarkdown('  ')).toBe('')
  })
})
```

#### Integration Tests

```typescript
// Example: Quick Capture Modal
describe('QuickCaptureModal', () => {
  it('should create note when saved', async () => {
    const { getByText, getByPlaceholder } = render(<QuickCaptureModal />)

    const titleInput = getByPlaceholder('Note title')
    fireEvent.change(titleInput, { target: { value: 'New Note' } })

    fireEvent.click(getByText('Save'))

    await waitFor(() => {
      const notes = CachedStorageService.getAllNotes()
      expect(notes.some(n => n.title === 'New Note')).toBe(true)
    })
  })

  it('should keyboard shortcut (Ctrl+Alt+N)', () => {
    const { getByRole } = render(<QuickCaptureModal />)
    const modal = getByRole('dialog')

    expect(modal).not.toBeVisible()

    fireEvent.keyDown(window, { key: 'n', ctrlKey: true, altKey: true })

    expect(modal).toBeVisible()
  })
})
```

#### Performance Tests

```typescript
// Example: Bundle size budget
describe('Bundle Performance', () => {
  it('should keep bundle under 300KB gzipped', async () => {
    const buildResult = await buildProduction()
    const bundleSize = getGzippedSize(buildResult.bundle)

    expect(bundleSize).toBeLessThan(300 * 1024) // 300KB
  })

  it('should load markdown editor in <500ms', async () => {
    const start = performance.now()

    // Dynamic import should be tested
    const { MarkdownEditor } = await import('./MarkdownEditor')

    const duration = performance.now() - start
    expect(duration).toBeLessThan(500)
  })
})
```

#### Accessibility Tests

```typescript
// Example: WCAG compliance
describe('Accessibility', () => {
  it('should have proper heading hierarchy', () => {
    const { container } = render(<NoteEditor />)

    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6')
    const levels = Array.from(headings).map(h => parseInt(h.tagName[1]))

    // Check for logical progression
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1)
    }
  })

  it('should have alt text for images', () => {
    const { container } = render(<NoteEditor />)

    const images = container.querySelectorAll('img')
    images.forEach(img => {
      expect(img.getAttribute('alt')).toBeTruthy()
    })
  })

  it('should be keyboard navigable', () => {
    const { getByRole } = render(<NoteEditor />)

    const buttons = getByRole('button')
    buttons.forEach(button => {
      expect(button).toHaveProperty('tabIndex', 0)
    })
  })
})
```

### Phase 2b (Cloud Sync & Authentication)

**Additional Testing Focus:**
1. **API Tests** - Endpoint functionality
2. **Authentication Tests** - Login/logout flows
3. **Sync Tests** - Data consistency
4. **Load Tests** - Concurrent users
5. **Security Tests** - XSS, CSRF, injection

**Test Coverage Target:** 85%+

#### API Tests

```typescript
// Example: Sync API
describe('Sync API', () => {
  it('should sync notes to backend', async () => {
    const note = { id: '1', title: 'Test', content: 'Content' }
    const userId = 'user-123'

    const response = await syncNote(userId, note)

    expect(response.status).toBe(200)
    expect(response.data.id).toBe(note.id)
    expect(response.data.title).toBe(note.title)
  })

  it('should handle conflict when note updated on other device', async () => {
    const localNote = { id: '1', updatedAt: 1000, content: 'Local' }
    const remoteNote = { id: '1', updatedAt: 2000, content: 'Remote' }

    const resolved = resolveConflict(localNote, remoteNote)

    // Should prefer remote (newer)
    expect(resolved.content).toBe('Remote')
    expect(resolved.updatedAt).toBe(2000)
  })
})
```

#### Security Tests

```typescript
// Example: XSS prevention
describe('Security - XSS Prevention', () => {
  it('should sanitize note content from API', async () => {
    const maliciousNote = {
      id: '1',
      content: '<script>alert("XSS")</script>'
    }

    const sanitized = sanitizeNote(maliciousNote)

    expect(sanitized.content).not.toContain('<script>')
  })

  it('should prevent injection in search', async () => {
    const maliciousInput = "'; DROP TABLE notes; --"

    const results = await searchNotes(maliciousInput)

    // Should not execute SQL
    expect(results).not.toThrow()
  })
})
```

---

## Testing Tools & Setup

### Current Setup (MVP)

```json
{
  "devDependencies": {
    "@testing-library/react": "^14.x",
    "@testing-library/jest-dom": "^6.x",
    "vitest": "^0.34.x",
    "eslint": "^8.x",
    "@typescript-eslint/parser": "^6.x",
    "@typescript-eslint/eslint-plugin": "^6.x"
  }
}
```

### Phase 2a Additions

```json
{
  "devDependencies": {
    "cypress": "^13.x",           // E2E testing
    "lighthouse": "^10.x",        // Performance testing
    "axe-core": "^4.x",           // Accessibility testing
    "size-limit": "^8.x"          // Bundle size monitoring
  }
}
```

### Phase 2b Additions

```json
{
  "devDependencies": {
    "supertest": "^6.x",          // API testing
    "jest-mock-extended": "^3.x", // Mock testing
    "artillery": "^2.x",          // Load testing
    "owasp-zap": "^1.x"           // Security testing
  }
}
```

---

## QA Process

### Before Every Commit

```bash
# 1. Type check
npm run type-check

# 2. Lint
npm run lint --fix

# 3. Test
npm run test

# 4. Build
npm run build

# 5. Preview production build
npm run preview
```

### PR Review Checklist

**Code Quality:**
- [ ] Follows project conventions
- [ ] TypeScript strict mode passes
- [ ] ESLint has no errors
- [ ] No console.error/warn in production

**Testing:**
- [ ] Unit tests for new features
- [ ] Integration tests for workflows
- [ ] Performance impact documented
- [ ] No performance regression

**Security:**
- [ ] Input validation in place
- [ ] No hardcoded secrets
- [ ] Error messages don't leak info
- [ ] HTTPS compliance check

**Accessibility:**
- [ ] WCAG 2.1 AA compliant
- [ ] Keyboard navigation works
- [ ] Screen reader friendly
- [ ] Color contrast sufficient

**Performance:**
- [ ] Bundle size increase < 50KB
- [ ] Load time impact < 100ms
- [ ] No memory leaks
- [ ] Database queries optimized

### QA Sign-Off Before Release

- [ ] All tests passing
- [ ] Manual testing completed
- [ ] Performance benchmarks met
- [ ] Security review passed
- [ ] Accessibility verified
- [ ] Browser compatibility confirmed
- [ ] Mobile responsiveness checked
- [ ] Deployment plan reviewed

---

## Automated Testing Pipeline

### GitHub Actions Workflow

```yaml
name: Test & QA

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run type-check

      - name: Lint
        run: npm run lint

      - name: Unit tests
        run: npm run test

      - name: Build
        run: npm run build

      - name: Bundle size check
        run: npm run check-bundle-size

      - name: Accessibility audit
        run: npm run audit:a11y

      - name: Security audit
        run: npm audit

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

---

## Performance Benchmarking

### Before & After Comparisons

Every PR should include performance impact:

```markdown
## Performance Impact

### Bundle Size
- Before: 98 KB gzipped
- After:  103 KB gzipped
- Change: +5 KB (+5%)
- ✅ Within budget (< 300 KB)

### Load Time (p50)
- Before: 38 ms
- After:  41 ms
- Change: +3 ms (+8%)
- ✅ Within budget (< 2s)

### Parse/Render (p95)
- Before: 120 ms
- After:  125 ms
- Change: +5 ms (+4%)
- ✅ No significant impact
```

### Regression Testing

```bash
# Baseline (run once)
npm run benchmark -- --save

# On each change
npm run benchmark -- --compare

# Expected output:
# ✅ Page load:     38ms (baseline: 38ms) ~0% change
# ✅ Bundle size:   103KB (baseline: 98KB) ~5% change
# ✅ Memory usage:  15MB (baseline: 14MB) ~7% change
```

---

## Manual Testing Plan

### Phase 2a Feature Testing

#### Markdown Editor (NEVA-45)
```
Desktop (Chrome):
  [ ] Parse bold, italic, code
  [ ] Render live preview correctly
  [ ] Syntax highlighting works
  [ ] Buttons produce correct markdown
  [ ] Escape special characters

Desktop (Firefox):
  [ ] All above

Desktop (Safari):
  [ ] All above

Mobile (iOS Safari):
  [ ] Touch input works
  [ ] Preview readable
  [ ] Toolbar accessible

Mobile (Android Chrome):
  [ ] Touch input works
  [ ] Preview readable
  [ ] Toolbar accessible
```

#### Quick Capture Modal (NEVA-48)
```
Desktop:
  [ ] FAB visible and clickable
  [ ] Modal appears/disappears
  [ ] Note saves correctly
  [ ] Keyboard shortcut works (Ctrl+Alt+N)
  [ ] Can expand to full editor
  [ ] Escape closes modal

Mobile:
  [ ] FAB accessible
  [ ] Modal readable
  [ ] Note saves correctly
  [ ] Full editor opens correctly
```

### Phase 2b API Testing

#### Authentication
```
[ ] Sign up works
[ ] Email verification (if enabled)
[ ] Login works
[ ] Session persists across page reload
[ ] Logout clears session
[ ] Invalid credentials rejected
[ ] Too many failed attempts throttled
```

#### Sync
```
[ ] Create note on device A
[ ] Note appears on device B
[ ] Edit on device B
[ ] Changes sync back to device A
[ ] Offline write then sync works
[ ] Conflict resolved correctly
```

---

## Test Coverage Requirements

### By Phase

**Phase 2a:**
- Services: 90%+ coverage
- Components: 80%+ coverage
- Utils: 95%+ coverage

**Phase 2b:**
- Services: 90%+ coverage
- Components: 85%+ coverage
- API routes: 95%+ coverage
- Auth flows: 100% coverage
- Utils: 95%+ coverage

### Commands

```bash
# Generate coverage report
npm run test -- --coverage

# View coverage in browser
open coverage/lcov-report/index.html

# Check coverage threshold
npm run test:coverage-check
```

---

## Monitoring & Alerts

### Production Monitoring

```javascript
// Monitor for regressions
setInterval(() => {
  const health = ProductionMonitoringService.getHealthStatus()

  if (health.status !== 'healthy') {
    console.warn('Health degraded:', health)
    // Alert team
  }
}, 60000)
```

### Error Tracking (Phase 2b)

```typescript
// Sentry integration
import * as Sentry from '@sentry/react'

Sentry.init({
  dsn: process.env.REACT_APP_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
})

// Errors automatically reported
```

---

## Quality Metrics Dashboard

Create a dashboard to track:

```
Dashboard Metrics:
  - Build status (passing/failing)
  - Test coverage (target: 80%+)
  - Bundle size (target: < 300KB)
  - Load time (target: < 2s)
  - Error rate (target: < 0.5%)
  - Uptime (target: 99.5%+)
  - Performance score (Lighthouse)
  - Accessibility score (WCAG)
```

---

## Defect Tracking

### Bug Priority Levels

| Priority | Response Time | Fix Time | Example |
|----------|---------------|----------|---------|
| P0 | < 1 hour | < 24 hours | App crash, data loss |
| P1 | < 4 hours | < 48 hours | Feature broken, security issue |
| P2 | < 1 day | < 1 week | Performance issue, UX problem |
| P3 | < 1 week | < 2 weeks | Minor issue, nice-to-have |

### Bug Reporting Template

```markdown
## Title
[Clear, descriptive title]

## Priority
[ ] P0 (Critical)
[ ] P1 (High)
[ ] P2 (Medium)
[ ] P3 (Low)

## Environment
- OS: [Windows/macOS/Linux]
- Browser: [Chrome/Firefox/Safari/Edge]
- Version: [version number]

## Steps to Reproduce
1. ...
2. ...
3. ...

## Expected Result
...

## Actual Result
...

## Screenshots/Video
[Attach if helpful]
```

---

## Continuous Improvement

### Weekly QA Review
- Review failing tests
- Update test coverage metrics
- Identify flaky tests
- Plan improvements

### Monthly QA Retrospective
- Analyze test effectiveness
- Review defect patterns
- Update QA processes
- Team training needs

### Quarterly Security Review
- Update threat assessment
- Review security incidents (if any)
- Penetration testing (Phase 2b+)
- Compliance updates

---

## Resources

### Testing Frameworks
- [Vitest](https://vitest.dev/) - Unit testing
- [React Testing Library](https://testing-library.com/react) - Component testing
- [Cypress](https://www.cypress.io/) - E2E testing
- [Playwright](https://playwright.dev/) - Cross-browser testing

### Tools
- [ESLint](https://eslint.org/) - Code quality
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Lighthouse](https://developers.google.com/web/tools/lighthouse) - Performance
- [Axe DevTools](https://www.deque.com/axe/devtools/) - Accessibility

### Learning
- [Testing Best Practices](https://testingjavascript.com/)
- [React Testing Patterns](https://kentcdodds.com/blog/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## Next Steps

### Before Phase 2a Starts
- [ ] Set up test infrastructure (vitest, testing-library)
- [ ] Create testing guidelines
- [ ] Define coverage requirements
- [ ] Team training on testing

### During Phase 2a Development
- [ ] Write tests as features are built
- [ ] Monitor coverage metrics
- [ ] Review test quality in PRs
- [ ] Fix flaky tests immediately

### Before Phase 2b Starts
- [ ] Add API testing tools
- [ ] Add security testing
- [ ] Add load testing setup
- [ ] Expand coverage to 85%+

### During Phase 2b Development
- [ ] Test authentication flows
- [ ] Load test sync operations
- [ ] Security test all endpoints
- [ ] Monitor production metrics

---

**Created:** 2026-03-31
**Status:** Ready for team review
**Owner:** CTO
**Next Review:** Before Phase 2 development starts
