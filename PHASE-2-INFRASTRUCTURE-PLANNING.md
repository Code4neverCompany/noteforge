# Phase 2 Infrastructure Planning

**Status:** Planning Document
**Created:** 2026-03-31
**Owner:** CTO
**Target:** Phase 2 Planning & Execution

---

## Overview

This document outlines technical decisions, infrastructure improvements, and architectural changes needed as NoteForge transitions from MVP to Phase 2 features. Based on MVP performance and the proposed Phase 2 feature set.

---

## Phase 2 Feature Set & Technical Impact

### Proposed Phase 2 Features
1. **Rich Text Editing with Markdown** (NEVA-45)
2. **Quick Capture Modal** (NEVA-46)
3. **User Feedback System** (from NEVA-66)
4. **Analytics Dashboard** (from monitoring work)
5. **Cloud Sync Improvements** (enhancement)

### Technical Implications
| Feature | Impact | Effort | Infrastructure Need |
|---------|--------|--------|---------------------|
| Markdown Support | Bundle size +5-10% | Medium | None (client-side only) |
| Quick Capture | Minimal impact | Low | None |
| Feedback System | New API endpoint needed | Medium | Backend service |
| Analytics Dashboard | Query performance | Medium | Analytics database |
| Cloud Sync | Network load | Medium | Sync server |

---

## Infrastructure Decisions for Phase 2

### Decision 1: Backend Architecture

**Options:**

**A. Continue Client-Side Only (Recommended for Phase 2a)**
- ✅ Pros: Zero deployment complexity, instant scaling, no ops overhead
- ❌ Cons: No cloud sync, no persistent feedback, limited analytics
- **Use Case:** Features that don't require backend (markdown, quick capture)
- **Timeline:** Can execute in next sprint

**B. Add Minimal Backend (Node.js + Express)**
- ✅ Pros: Simple to implement, good for feedback/sync
- ❌ Cons: Requires deployment infrastructure, cost ~$50-100/month
- **Use Case:** Cloud sync, user feedback storage
- **Timeline:** 2-3 sprints to implement

**C. Serverless Functions (AWS Lambda + DynamoDB)**
- ✅ Pros: Scales automatically, pay-per-use, no server management
- ❌ Cons: Cold start latency, vendor lock-in
- **Use Case:** Feedback API, analytics queries
- **Timeline:** 2-3 sprints

**Recommendation:** Phased approach
- **Phase 2a:** Client-side features only (markdown, quick capture)
- **Phase 2b:** Add minimal Node.js backend for feedback API
- **Phase 2c:** Migrate to serverless if usage grows

### Decision 2: Database Strategy

**Current State:** localStorage (client-side only)

**Options:**

**A. Keep localStorage + JSON Export (for Phase 2a)**
- Users manage their own backups
- No server-side storage
- Works well for single-user app

**B. Add Backend Database**

| Option | Tech Stack | Cost | Complexity |
|--------|-----------|------|-----------|
| Firebase | Firestore + Auth | Free tier available | Low |
| PostgreSQL | SQL database | $9-50/month | Medium |
| MongoDB | NoSQL database | Free tier available | Low |
| DynamoDB | AWS serverless | Pay-per-request | Medium |

**Recommendation for Phase 2:**
- Keep localStorage for primary storage
- Add optional cloud backup to simple Node.js backend
- Use PostgreSQL for user accounts + feedback data
- Migrate to full sync backend in Phase 3

### Decision 3: Authentication & User Accounts

**Current State:** No authentication (single-user app)

**Needed for Phase 2b:**
- User accounts (sign up/login)
- Session management
- Password security

**Technology Choices:**

| Tech | Auth Method | Pros | Cons |
|------|-------------|------|------|
| Auth0 | OAuth 2.0 | Industry standard, secure | $99+/month |
| Firebase Auth | Multiple providers | Easy to use, good UX | Google vendor lock-in |
| Custom JWT | Token-based | Full control | More complex |
| NextAuth.js | Session + OAuth | Great DX, open source | Requires Node.js |

**Recommendation:** Firebase Auth for Phase 2 (easy integration, good UX, free tier)

### Decision 4: Analytics & Monitoring Evolution

**Current State:** In-app analytics + ProductionMonitoringService

**Phase 2 Enhancements:**

1. **Remote Error Tracking**
   - **Tool:** Sentry (recommended)
   - **Cost:** Free tier available ($99+/month paid)
   - **Setup:** 30 minutes
   - **Benefit:** Centralized error dashboard

2. **User Analytics**
   - **Tool:** Mixpanel or Segment
   - **Cost:** Free tier → $999+/month at scale
   - **Setup:** 1-2 hours
   - **Benefit:** User behavior tracking, cohort analysis

3. **Performance Monitoring**
   - **Tool:** Datadog or New Relic
   - **Cost:** $15+/month
   - **Setup:** 1 hour
   - **Benefit:** Real-time dashboards, alerting

**Phase 2 Recommendation:**
- Integrate Sentry (free tier, no setup required)
- Keep current analytics (low cost, privacy-preserving)
- Defer Datadog until Phase 3 (if scaling beyond 1000 users)

---

## Architecture Evolution Path

### MVP (Current - ✅ Complete)
```
┌─────────────────────┐
│   React App         │
│  (GitHub Pages)     │
│                     │
│ ├─ localStorage     │
│ ├─ Monitoring       │
│ └─ Analytics        │
└─────────────────────┘
```

**Characteristics:**
- Static site deployment
- Zero backend services
- Client-side data storage
- ~100% scalable (CDN-backed)

### Phase 2a (Features Only)
```
┌─────────────────────┐
│   React App         │
│  (GitHub Pages)     │
│  + Markdown Editor  │
│  + Quick Capture    │
│                     │
│ ├─ localStorage     │
│ ├─ Monitoring       │
│ └─ Analytics        │
└─────────────────────┘
      ↓
┌──────────────────────┐
│   Sentry (Error)    │
│   (Cloud Service)   │
└──────────────────────┘
```

**Timeline:** 2-3 weeks
**Effort:** Medium (mostly feature dev, not infra)
**Cost:** +$0 (Sentry free tier)

### Phase 2b (Cloud Sync)
```
┌─────────────────────┐
│   React App         │
│  (GitHub Pages)     │
│                     │
│ ├─ localStorage     │
│ ├─ Monitoring       │
│ └─ Analytics        │
└─────────────────────┘
      ↓
┌──────────────────────────────┐
│   Node.js Backend            │
│   (Heroku or Railway)        │
│   ├─ Auth (Firebase)         │
│   ├─ Feedback API            │
│   └─ Sync API                │
└──────────────────────────────┘
      ↓
┌──────────────────────────────┐
│   PostgreSQL Database        │
│   (user accounts, feedback)  │
└──────────────────────────────┘
```

**Timeline:** 4-6 weeks
**Effort:** High (new backend service)
**Cost:** +$50-100/month (backend + database)

### Phase 3 (Collaboration)
```
┌─────────────────────┐
│   React App         │
│  (Vercel/Netlify)   │
│                     │
│ ├─ WebSocket        │
│ ├─ Real-time UI     │
│ └─ Offline support  │
└─────────────────────┘
      ↓
┌──────────────────────────────┐
│   Backend Service            │
│   (Docker on AWS/GCP)        │
│   ├─ WebSocket Server        │
│   ├─ Collaboration Engine    │
│   └─ Advanced Sync           │
└──────────────────────────────┘
      ↓
┌──────────────────────────────┐
│   Scaled Database            │
│   (Read replicas, caching)   │
└──────────────────────────────┘
```

**Timeline:** 8-12 weeks
**Effort:** Very High (complex architecture)
**Cost:** +$200-500/month (scaling infrastructure)

---

## Infrastructure Checklist for Phase 2

### Before Starting Phase 2a (Client-Side Features)
- [ ] Review current monitoring baseline (DONE)
- [ ] Plan Sentry integration
- [ ] Decide on markdown library (remark? markdown-it?)
- [ ] Plan bundle size increase
- [ ] Prepare performance test suite

### Before Starting Phase 2b (Cloud Sync)
- [ ] Design API schema (note sync, conflicts, etc.)
- [ ] Set up Node.js backend project
- [ ] Configure Firebase Auth
- [ ] Design database schema
- [ ] Plan data migration strategy
- [ ] Implement CI/CD for backend
- [ ] Set up staging environment
- [ ] Plan rollout strategy

### Before Starting Phase 3 (Collaboration)
- [ ] Evaluate WebSocket vs HTTP polling
- [ ] Design real-time sync protocol
- [ ] Plan conflict resolution algorithm
- [ ] Evaluate operational transformation vs CRDT
- [ ] Set up message queue (Redis/RabbitMQ)
- [ ] Plan horizontal scaling

---

## Deployment Infrastructure Evolution

### Current (MVP)
```
Development:  Local dev server (Vite)
Staging:      None (test on main before merge)
Production:   GitHub Pages (static site)
```

### Phase 2a (Features)
```
Development:  Local dev server (Vite)
Staging:      Vercel preview deployments
Production:   GitHub Pages or Vercel
```

**Changes:**
- Add Vercel for preview deployments (free)
- Keep GitHub Pages as primary (zero cost)
- Add Sentry error tracking

### Phase 2b (Cloud Sync)
```
Development:  Local (Node.js + React)
Staging:      Heroku staging environment
Production:   Backend: Railway/Render
              Frontend: Vercel
              Database: PostgreSQL managed service
```

**Changes:**
- Add backend service (Railway ~$5/month)
- Add PostgreSQL database (Vercel Postgres ~$15/month)
- Add staging environment for testing
- Update deployment pipeline (frontend + backend)
- Add database migrations to CI/CD

### Phase 3 (Collaboration)
```
Development:  Docker Compose (local full stack)
Staging:      Full staging replica (scaled down)
Production:   Kubernetes or Docker Swarm
              Backend: ECS/Kubernetes
              Database: RDS/CloudSQL
              Cache: Redis
              Queue: RabbitMQ
```

**Changes:**
- Container orchestration
- Database replication
- Cache layer
- Message queue
- Monitoring (Datadog/New Relic)

---

## Technology Recommendations

### For Phase 2a (Markdown Support)
```
Frontend:
  - markdown-it or remark (parsing)
  - react-markdown (rendering)
  - prismjs (syntax highlighting)
  - Bundle impact: ~30-50 KB gzipped

Build optimization:
  - Code splitting for markdown editor
  - Lazy load markdown libraries
  - Tree-shaking unused remark plugins
```

### For Phase 2b (Cloud Sync)
```
Backend:
  - Node.js 18+ (runtime)
  - Express (web framework)
  - TypeScript (type safety)
  - Prisma (ORM)
  - PostgreSQL (database)
  - Redis (sessions cache)

Deployment:
  - Docker (containerization)
  - GitHub Actions (CI/CD)
  - Railway or Render (PaaS)

Security:
  - bcryptjs (password hashing)
  - jsonwebtoken (JWT)
  - helmet (security headers)
  - rate-limiting (API protection)
```

### For Phase 3 (Collaboration)
```
Backend additions:
  - Socket.io or ws (WebSockets)
  - Bull or bee-queue (job queue)
  - y-websocket or Automerge (CRDT)
  - Kubernetes (orchestration)

Observability:
  - Prometheus (metrics)
  - Loki (logs)
  - Jaeger (tracing)
  - Grafana (dashboards)
```

---

## Performance & Scaling Considerations

### Phase 2a Performance Budget
```
Initial Load:           < 3s (target, currently 38ms)
Markdown Editor Load:   < 500ms (additional code)
Bundle Size:            < 300 KB gzipped (currently ~100 KB)
```

**Optimization strategies:**
- Code-split markdown editor (load on demand)
- Lazy load syntax highlighting
- Minify markdown libraries
- Use dynamic imports for plugins

### Phase 2b Scaling Expectations
```
Concurrent Users:       100-1000
Requests per second:    10-100
Database Connections:   10-20 (connection pool)
Backend CPU:            Low (mostly I/O bound)
Estimated Load Time:    +100-200ms (API calls)
```

**Scaling approach:**
- Start with single backend instance
- Monitor response times and CPU
- Add second instance at 50% CPU utilization
- Use load balancer after 2 instances
- Cache frequently accessed data (Redis)

### Phase 3 Scaling Strategy
```
Expected Users:         1000-10,000
Concurrent:             50-500
Requests/sec:           100-1000
Real-time Connections:  100-500 WebSocket connections

Horizontal scaling:
  - Multiple backend instances (Kubernetes)
  - Database read replicas
  - Redis cluster for caching
  - CDN for static assets
  - Message queue for background jobs
```

---

## Cost Evolution

### Phase 1 (Current MVP)
```
GitHub Pages:       $0/month
GitHub Actions:     $0/month (within free tier)
Total:              $0/month
```

### Phase 2a (Markdown Features)
```
GitHub Pages:       $0/month
GitHub Actions:     $0/month
Sentry Free:        $0/month
Vercel Preview:     $0/month
Total:              $0/month
```

### Phase 2b (Cloud Sync)
```
Vercel Frontend:    $0-20/month (hobby tier free)
Railway Backend:    $5-50/month
Vercel Postgres:    $15-100/month
Sentry:             $0-99/month (free tier available)
Total:              $20-270/month
```

### Phase 3 (Collaboration)
```
Kubernetes:         $50-200/month
Database (RDS):     $50-300/month
Redis Cache:        $20-100/month
Message Queue:      $20-100/month
Monitoring:         $50-300/month
CDN:                $10-100/month
Total:              $200-1,000/month (depending on scale)
```

---

## Risk Mitigation

### Phase 2a Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Bundle size bloat | Code splitting, lazy loading |
| Markdown XSS | Use trusted markdown library + sanitization |
| Performance regression | Benchmark before/after, automated tests |
| User confusion | Clear documentation, tutorials |

### Phase 2b Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Data loss during sync | Version history, backup strategy |
| Authentication breach | Use established auth provider (Firebase) |
| Database outage | Regular backups, failover strategy |
| API performance | Caching, database optimization, load testing |

### Phase 3 Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Merge conflicts | CRDT or OT algorithm implementation |
| Network latency | Optimistic updates, conflict resolution |
| Distributed systems complexity | Start with simple sync, iterate |
| Cost explosion | Monitor spending, implement quotas |

---

## Rollout Strategy

### Phase 2a Rollout (Markdown Features)
```
Week 1:      Feature development
Week 2:      Testing & optimization
Week 2 (day 3): Beta release to team
Week 2 (day 4): Public release
Monitor:     Error rates, performance metrics
Rollback:    Revert to previous build if >1% error rate
```

### Phase 2b Rollout (Cloud Sync)
```
Week 1-2:     Backend development & testing
Week 3:       Integration testing (frontend + backend)
Week 4:       Staging environment testing
Week 4 (day 5): Beta release to team (limited users)
Week 5:       Gradual rollout (10%, 50%, 100%)
Monitor:      API response times, sync conflicts
Rollback:     Feature flag to disable sync
```

### Phase 3 Rollout (Collaboration)
```
Week 1-4:     Collaboration engine development
Week 5:       Infrastructure setup (Kubernetes)
Week 6:       Load testing
Week 7:       Private beta (invited users)
Week 8-10:    Gradual public rollout
Monitor:      Concurrent connections, CPU/memory
Rollback:     Disable collaboration features
```

---

## Success Metrics

### Phase 2a Success
- ✅ Markdown editor works without errors
- ✅ Bundle size < 300 KB gzipped
- ✅ Page load time < 3s (p95)
- ✅ No performance regression
- ✅ User satisfaction > 80%

### Phase 2b Success
- ✅ Cloud sync reliability > 99.9%
- ✅ API response time < 200ms (p95)
- ✅ Zero data loss incidents
- ✅ User adoption > 50%
- ✅ Monthly churn < 5%

### Phase 3 Success
- ✅ Concurrent collab sessions > 100
- ✅ Conflict resolution accuracy > 99%
- ✅ Real-time sync latency < 500ms
- ✅ Scaling to 10,000 users without performance degradation
- ✅ Cost per user < $1/month

---

## Next Steps

### Immediate (Before Phase 2 Starts)
1. [ ] Review this document with team
2. [ ] Decide on Phase 2a vs 2b prioritization
3. [ ] Evaluate markdown libraries (create POC)
4. [ ] Finalize technology choices
5. [ ] Create detailed implementation plan for Phase 2a

### Phase 2a Planning
1. [ ] Break down features into tasks
2. [ ] Assign markdown implementation
3. [ ] Assign quick capture implementation
4. [ ] Create performance test suite
5. [ ] Set up Sentry integration

### Phase 2b Planning (Start after Phase 2a)
1. [ ] Design API specifications
2. [ ] Set up Node.js backend project
3. [ ] Configure Firebase Auth
4. [ ] Design database schema
5. [ ] Create deployment pipeline

---

## References & Resources

### Documentation
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) - Current production setup
- [PRODUCTION-MONITORING.md](./PRODUCTION-MONITORING.md) - Monitoring procedures
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Current system architecture

### Key Decisions
- [CEO Phase Decision](../memory/ceo-phase-decision.md) - Phase prioritization
- [Phase Decision Framework](../memory/phase-decision-framework.md) - Options analysis

### External Resources
- [Node.js Deployment Guide](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [Redis Caching Patterns](https://redis.io/docs/manual/client-side-caching/)
- [Markdown Security](https://github.com/markdown-it/markdown-it/issues)

---

**Created:** 2026-03-31
**Status:** Ready for team review
**Owner:** CTO
**Next Review:** Before Phase 2a starts
