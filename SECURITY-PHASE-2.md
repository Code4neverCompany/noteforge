# Security Considerations for Phase 2

**Status:** Planning Document
**Created:** 2026-03-31
**Owner:** CTO
**Target:** Phase 2b (Cloud Sync & Authentication)

---

## Overview

As NoteForge transitions from a client-side application to a system with user authentication and cloud synchronization, security becomes critical. This document outlines security requirements, threats, and mitigation strategies for Phase 2.

---

## Current Security Posture (MVP)

### ✅ Strengths
- **Static site deployment** - No server vulnerabilities
- **HTTPS/TLS** - Automatic via GitHub Pages
- **No authentication** - No credential exposure
- **localStorage isolation** - Per-user browser storage
- **React XSS protection** - Built-in context escaping
- **CSP headers** - GitHub Pages default

### ⚠️ Limitations
- **No encryption** - localStorage in plain text
- **No user accounts** - Data not backed up
- **No audit logging** - No activity tracking
- **Single device** - No multi-device sync
- **Local-only data** - Lost if browser cleared

---

## Phase 2 Security Threats

### Authentication & Access Control

| Threat | Risk | Impact | Mitigation |
|--------|------|--------|-----------|
| Weak passwords | Account takeover | Full data access | Use auth provider, enforce policies |
| Session hijacking | Unauthorized access | Data theft | Secure session management, HTTPS |
| Credential theft | Phishing attacks | Account compromise | Multi-factor auth (Phase 3) |
| Account enumeration | Privacy leak | Expose user accounts | Rate limiting, generic error messages |

### Data Security

| Threat | Risk | Impact | Mitigation |
|--------|------|--------|-----------|
| Data in transit | Network interception | Notes exposed | HTTPS, TLS 1.3+ |
| Data at rest | Server breach | Notes stolen | Encryption at rest, key rotation |
| Unauthorized access | SQL injection | Data breach | Parameterized queries, ORM |
| Data leakage | Misconfigured database | Privacy violation | Least privilege access |

### Application Security

| Threat | Risk | Impact | Mitigation |
|--------|------|--------|-----------|
| XSS attacks | Code injection | Session theft | Input validation, output encoding |
| CSRF attacks | Forced actions | Unauthorized changes | CSRF tokens, SameSite cookies |
| Insecure deserialization | Code execution | Complete compromise | Validate all input, type-check |
| API abuse | DoS attacks | Service unavailable | Rate limiting, authentication |

### Infrastructure Security

| Threat | Risk | Impact | Mitigation |
|--------|------|--------|-----------|
| DDoS attacks | Service unavailable | Data unavailable | CDN protection, auto-scaling |
| Database breach | Data leak | Privacy violation | Backups, encryption, monitoring |
| Environment leak | Credentials exposed | Account compromise | Secrets management, auditing |
| Dependency vulnerabilities | Code injection | Complete compromise | Dependency scanning, updates |

---

## Security Requirements by Phase

### Phase 2a (Client-Side Features - Markdown, Quick Capture)

**Requirements:**
- ✅ Input validation (markdown, user input)
- ✅ XSS prevention
- ✅ No new attack surface

**Implementation:**
```typescript
// Sanitize markdown input
import DOMPurify from 'dompurify'

function renderMarkdown(input: string) {
  const html = markdownToHtml(input)
  const clean = DOMPurify.sanitize(html)
  return clean
}
```

**Testing:**
- [ ] XSS payload testing (script tags, event handlers)
- [ ] Bundle size impact (DOMPurify ~10KB)
- [ ] Performance impact (sanitization overhead)

### Phase 2b (Cloud Sync & Authentication)

**Requirements:**
- ✅ User authentication (signup/login)
- ✅ Session management
- ✅ Data encryption in transit (TLS)
- ✅ API authentication
- ✅ Rate limiting
- ✅ Input validation
- ✅ Error message security

**Security Checklist:**

#### Frontend Security
```typescript
// 1. Input validation
function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validatePassword(password: string): boolean {
  // Minimum 12 characters, mix of types
  return password.length >= 12 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
}

// 2. Secure token storage
// Use httpOnly cookies (better than localStorage)
// Don't expose tokens in localStorage

// 3. CSRF protection
// Firebase Auth handles CSRF tokens automatically

// 4. Content Security Policy
// Set in response headers (backend)
// default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'
```

#### Backend Security (Node.js)
```typescript
// 1. Helmet - Security headers
import helmet from 'helmet'
app.use(helmet())

// 2. Rate limiting
import rateLimit from 'express-rate-limit'
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
})
app.use('/api/', limiter)

// 3. Input validation
import { body, validationResult } from 'express-validator'
app.post('/api/notes', [
  body('title').trim().isLength({ max: 500 }),
  body('content').trim().isLength({ max: 50000 }),
  (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    // Process validated input
  }
])

// 4. Parameterized queries
const query = 'SELECT * FROM notes WHERE userId = $1'
db.query(query, [userId])

// 5. Password hashing
import bcrypt from 'bcryptjs'
const hash = await bcrypt.hash(password, 10)
const match = await bcrypt.compare(password, hash)

// 6. Environment secrets
// Use .env.local for sensitive data (not in repo)
const apiKey = process.env.DATABASE_URL
```

#### Database Security
```sql
-- 1. User isolation
-- Ensure users can only access their own data
SELECT * FROM notes WHERE userId = :userId

-- 2. Soft deletes
-- Never permanently delete user data immediately
ALTER TABLE notes ADD COLUMN deletedAt TIMESTAMP

-- 3. Audit logging
-- Track all changes for compliance
CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  userId INTEGER REFERENCES users(id),
  action VARCHAR(50),
  table_name VARCHAR(50),
  oldValue JSONB,
  newValue JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
)

-- 4. Backups
-- Regular automated backups
BACKUP DATABASE noteforge TO 's3://backup-bucket/'
```

### Phase 3 (Collaboration & Advanced Features)

**Additional Requirements:**
- ✅ End-to-end encryption (optional, for privacy)
- ✅ Audit logging
- ✅ User roles and permissions
- ✅ Data retention policies
- ✅ Compliance (GDPR, CCPA)
- ✅ Penetration testing

---

## Implementation Checklist

### Before Phase 2b Starts

- [ ] **Security review of architecture**
  - Review database design
  - Review API design
  - Review authentication flow

- [ ] **Dependency security audit**
  ```bash
  npm audit
  npm outdated
  ```

- [ ] **Secret management setup**
  - Use .env.local (not in repo)
  - Use Vercel/Railway secrets
  - Rotate credentials regularly

- [ ] **Testing plan**
  - Unit tests for validation
  - Integration tests for auth flow
  - Security testing checklist

- [ ] **Team training**
  - OWASP Top 10
  - Secure coding practices
  - Incident response plan

### During Phase 2b Development

- [ ] **Code review checklist**
  - Input validation present
  - Error messages generic
  - No secrets in logs
  - HTTPS enforced
  - Rate limiting applied

- [ ] **Automated security scanning**
  - Dependency scanning (npm audit)
  - SAST scanning (CodeQL)
  - Container scanning (if using Docker)

- [ ] **Manual security testing**
  - XSS payload testing
  - SQL injection testing
  - CSRF attack testing
  - Authentication bypass testing

### Before Phase 2b Deployment

- [ ] **Security audit**
  - External security review (Phase 3?)
  - Penetration testing (Phase 3?)
  - Compliance verification

- [ ] **Monitoring & logging**
  - Auth failure logging
  - Error tracking (Sentry)
  - Attack detection (rate limiting)
  - Audit logging in place

- [ ] **Incident response plan**
  - Document security contacts
  - Define escalation procedures
  - Plan for security patches

---

## Security Best Practices

### Code Security

**DO:**
```typescript
// ✅ Validate all input
function createNote(input: any) {
  if (!input.title || typeof input.title !== 'string') {
    throw new Error('Invalid title')
  }
  if (input.title.length > 500) {
    throw new Error('Title too long')
  }
  // Process...
}

// ✅ Use parameterized queries
const user = db.query(
  'SELECT * FROM users WHERE id = $1',
  [userId]
)

// ✅ Hash passwords
const hash = await bcrypt.hash(password, 10)

// ✅ Use secure cookies
res.cookie('sessionId', token, {
  httpOnly: true,
  secure: true, // HTTPS only
  sameSite: 'Strict',
  maxAge: 1000 * 60 * 60 * 24 // 24 hours
})

// ✅ Log security events
logger.warn('Failed login attempt', { email, ip })

// ✅ Use HTTPS everywhere
app.use(function(req, res, next) {
  if (req.header('x-forwarded-proto') !== 'https') {
    return res.redirect('https://' + req.header('host') + req.url)
  }
  next()
})
```

**DON'T:**
```typescript
// ❌ Never trust client input
const notes = db.query('SELECT * FROM notes WHERE ' + userInput)

// ❌ Never log sensitive data
logger.info('User logged in', { password, ssn })

// ❌ Never store plaintext passwords
user.password = input.password

// ❌ Never expose error details
res.status(500).send(error.toString())

// ❌ Never hardcode secrets
const apiKey = 'sk-1234567890abcdef'

// ❌ Never trust Authorization header alone
// Always validate session server-side
```

### Dependency Management

**Update strategy:**
```bash
# Check for vulnerabilities
npm audit

# Update safely (test after)
npm update

# Check for outdated packages
npm outdated

# Use npm ci in CI/CD (reproducible installs)
npm ci
```

**Dependency review:**
- Review new dependencies before adding
- Check popularity and maintenance
- Avoid unmaintained packages
- Regular updates (weekly?)

### Secrets Management

**Environment variables** (Phase 2b):
```bash
# .env.local (NEVER commit to repo)
DATABASE_URL=postgres://user:password@host/db
JWT_SECRET=your-secret-key
API_KEY=key-from-service

# gitignore
.env.local
.env.*.local
node_modules/
dist/
```

**Secrets in CI/CD:**
- Use GitHub Secrets or provider secrets
- Never log secrets
- Rotate regularly
- Audit access

---

## Security Testing

### Manual Testing Checklist

**XSS Testing:**
```
Test input: <script>alert('XSS')</script>
Expected: Script should NOT execute
Test input: <img src="x" onerror="alert('XSS')">
Expected: Error handler should NOT execute
```

**SQL Injection Testing:**
```
Test input: ' OR '1'='1
Expected: Should not bypass authentication
Test input: '; DROP TABLE notes; --
Expected: Query should fail safely
```

**CSRF Testing:**
```
- Submit form without CSRF token
- Expected: Request should be rejected
- Check referer header validation
```

**Authentication Testing:**
```
- Try accessing protected routes without token
- Expected: 401 Unauthorized
- Try using invalid/expired token
- Expected: 401 Unauthorized
- Try modifying token payload
- Expected: 401 Unauthorized
```

### Automated Testing

```bash
# Dependency audit
npm audit

# SAST (Static Application Security Testing)
# GitHub CodeQL (automatic with GitHub Advanced Security)

# Container scanning (if using Docker)
# GitHub Container Registry scanning

# Dependency checking
# Dependabot (automatic with GitHub)
```

---

## Security Incident Response

### If Security Issue Found

1. **Immediately:**
   - Isolate affected system
   - Stop data exposure
   - Notify affected users (if applicable)

2. **Investigation:**
   - Determine scope (what was accessed)
   - Determine duration (how long)
   - Determine root cause

3. **Mitigation:**
   - Apply fix
   - Deploy patch
   - Verify fix
   - Monitor for exploitation

4. **Post-Incident:**
   - Document incident
   - Update processes
   - Inform team
   - Schedule security review

### Contact Points
- **Security Lead:** CTO
- **Incident Commander:** CEO
- **External:** security@4nevercompany.internal

---

## OWASP Top 10 Checklist for Phase 2

| # | Vulnerability | Phase 2b Status | Mitigation |
|---|----------------|-----------------|-----------|
| 1 | Broken Access Control | ⚠️ Implement | Row-level security, authorization checks |
| 2 | Cryptographic Failures | ⚠️ Implement | HTTPS, encryption, key management |
| 3 | Injection | ⚠️ Implement | Parameterized queries, input validation |
| 4 | Insecure Design | ✅ Plan | Threat modeling, secure architecture |
| 5 | Security Misconfiguration | ⚠️ Implement | Security headers, least privilege |
| 6 | Vulnerable Components | ✅ Monitor | Dependency audits, version updates |
| 7 | Auth & Session Management | ⚠️ Implement | Use auth provider, secure sessions |
| 8 | Software Supply Chain | ✅ Monitor | Dependency scanning, code review |
| 9 | Data Integrity Failures | ⚠️ Implement | Input validation, digital signatures |
| 10 | Logging & Monitoring | ⚠️ Implement | Error tracking, audit logging |

---

## Security Resources

### Learning
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [React Security](https://snyk.io/blog/10-react-security-best-practices/)

### Tools
- [npm audit](https://docs.npmjs.com/cli/audit) - Dependency vulnerabilities
- [OWASP ZAP](https://www.zaproxy.org/) - Penetration testing
- [Snyk](https://snyk.io/) - Vulnerability scanning
- [Burp Suite](https://portswigger.net/burp) - Web security testing

### Services (Phase 2b+)
- [Auth0](https://auth0.com/) - Authentication-as-a-service
- [Firebase Auth](https://firebase.google.com/docs/auth) - Simple auth
- [Snyk](https://snyk.io/) - Dependency scanning
- [GitHub Advanced Security](https://github.com/features/security) - CodeQL, secret scanning

---

## Next Steps

### Before Phase 2a Starts
- [ ] Review this document with team
- [ ] Update DEVELOPMENT-SETUP.md with security guidelines
- [ ] Add security validation for markdown input

### Before Phase 2b Starts
- [ ] Complete security design review
- [ ] Set up secrets management
- [ ] Implement security testing
- [ ] Create incident response plan
- [ ] Schedule security training

### Ongoing
- [ ] Regular dependency updates
- [ ] Security code reviews
- [ ] Monitoring and alerting
- [ ] Incident response drills

---

**Created:** 2026-03-31
**Status:** Ready for team review
**Owner:** CTO
**Next Review:** Before Phase 2b starts
