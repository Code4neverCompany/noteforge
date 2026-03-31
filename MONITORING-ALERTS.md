# NoteForge Production Alerting Rules

**Last Updated:** 2026-03-31
**Status:** ✅ Active
**Baseline:** MVP Deployment (2026-03-31 03:09 UTC)

---

## Alert Rules Matrix

### Critical Alerts (P0 - Immediate Response)

| Alert | Condition | Threshold | Escalate To | Action | Response Time |
|-------|-----------|-----------|-------------|--------|----------------|
| Service Unhealthy | health.status = 'unhealthy' | N/A | CEO + CTO | Page on-call, start war room | <5 min |
| High Error Rate | errorRate >= 5% | Absolute | CTO + Eng | Investigate logs, consider rollback | <10 min |
| Complete Outage | Page unreachable | N/A | CEO | Declare incident P1 | <2 min |
| Critical Error | severity = 'critical' | Any | CTO | Immediate investigation | <5 min |

### Warning Alerts (P1 - Close Monitoring)

| Alert | Condition | Threshold | Escalate To | Action | Response Time |
|-------|-----------|-----------|-------------|--------|----------------|
| Service Degraded | health.status = 'degraded' | N/A | CTO | Review metrics, plan fix | <30 min |
| Elevated Error Rate | 0.5% <= errorRate < 5% | Relative increase | Eng Lead | Investigate, monitor trend | <30 min |
| Slow Page Load | avgLatency > 2000ms | p99 | Eng Lead | Profile, identify bottleneck | <60 min |
| Memory Leak Suspect | Increasing error count | Over 1 hour | CTO | Review code, check for leaks | <60 min |

### Info Alerts (P2 - Standard Monitoring)

| Alert | Condition | Threshold | Escalate To | Action | Response Time |
|-------|-----------|-----------|-------------|--------|----------------|
| Service Healthy | health.status = 'healthy' | Baseline | Monitor | Continue operations | N/A |
| Performance Good | avgLatency < 100ms | p50 | Monitor | No action | N/A |
| Normal Error Rate | errorRate < 0.1% | Baseline | Monitor | No action | N/A |

---

## Alert Thresholds (Current Baseline)

### Tier 1: Healthy (Green)
```
errorRate: 0% - 0.1%
avgLatency: 0ms - 100ms
status: 'healthy'
activeUsers: N/A (single-page app)
```

### Tier 2: Degraded (Yellow)
```
errorRate: 0.1% - 0.5%
avgLatency: 100ms - 2000ms
status: 'degraded'
Action: Monitor closely, investigate cause
```

### Tier 3: Unhealthy (Red)
```
errorRate: > 0.5% OR > 5% for critical
avgLatency: > 2000ms OR > 5000ms for critical
status: 'unhealthy'
Action: Immediate escalation required
```

---

## Automated Alert Detection

### In ProductionMonitoringService

```typescript
// Health check runs every 60 seconds
// Automatically detects and logs alerts:
const health = ProductionMonitoringService.calculateHealthStatus()

if (health.status === 'unhealthy') {
  // CRITICAL ALERT
  console.error('🚨 SERVICE UNHEALTHY')
}

if (health.status === 'degraded') {
  // WARNING ALERT
  console.warn('⚠️  SERVICE DEGRADED')
}
```

### Error Severity Auto-Escalation

```typescript
// Critical errors reported immediately
if (severity === 'critical') {
  // Send to monitoring endpoint
  ProductionMonitoringService.reportError(error)
}
```

---

## Alert Triggers

### Trigger 1: Health Status Degradation

**Monitor:** `ProductionMonitoringService.getHealthStatus()`

**Triggered When:**
- health.status changes from 'healthy' → 'degraded'
- health.status changes to 'unhealthy'

**Check Interval:** 60 seconds

**Notification:** Automatic in development, log to console

### Trigger 2: Error Rate Spike

**Monitor:** `errorCount / requestCount * 100`

**Triggered When:**
- Error rate > 0.5% (warning)
- Error rate > 5% (critical)

**Check Interval:** Real-time

**Notification:** Automatic on first error exceeding threshold

### Trigger 3: Performance Degradation

**Monitor:** Average latency over last 60 seconds

**Triggered When:**
- Avg latency > 2s (warning)
- Avg latency > 5s (critical)

**Check Interval:** 60 seconds

**Notification:** Alert in health check

### Trigger 4: Specific Feature Failure

**Monitor:** Event tracking and error context

**Triggered When:**
- Feature error rate > threshold
- Feature consistently fails

**Check Interval:** Per operation

**Notification:** Manual investigation required

---

## Alert Response Playbooks

### Playbook 1: High Error Rate (> 5%)

```
Step 1: Identify Error Pattern
  - Access: ProductionMonitoringService.getAllErrors?.()
  - Look for: Common error message, same context
  - Question: Is it all users or specific action?

Step 2: Check Recent Changes
  - git log --oneline -20
  - Check: What changed in last deployment?
  - Action: If found bad commit, consider revert

Step 3: Verify Service Status
  - Can you reproduce the error?
  - Is it specific to a feature or browser?
  - Is there a workaround?

Step 4: Escalation Decision
  - Error rate still > 5%? → Escalate to CEO
  - Can identify cause? → Work on fix
  - Must rollback? → Notify CEO, execute rollback

Timeline: Complete within 15 minutes
```

### Playbook 2: Service Degraded (health = 'degraded')

```
Step 1: Assess Impact
  - Check: avgLatency value
  - Check: errorRate value
  - Question: Is this affecting all users?

Step 2: Investigate Root Cause
  - Profile: Chrome DevTools Performance
  - Check: localStorage size
  - Check: Network waterfall
  - Check: Browser console errors

Step 3: Identify Fix
  - Is it code? → Deploy fix
  - Is it infrastructure? → Scale/optimize
  - Is it external? → Wait for dependency fix

Step 4: Monitor Recovery
  - Deploy fix
  - Watch health status return to normal
  - Verify metrics within SLO

Timeline: Start investigation within 5 minutes
```

### Playbook 3: Specific Feature Broken

```
Step 1: Verify the Issue
  - Reproduce the feature error
  - Check: Does basic app still work?
  - Check: Other similar features working?

Step 2: Find Error Context
  - Browser console errors
  - ProductionMonitoringService logs
  - AnalyticsService event tracking

Step 3: Check Dependencies
  - Is it related to recent commit?
  - Did we deploy new code for this feature?
  - Is it browser-specific?

Step 4: Apply Fix
  - Code fix? → Create PR, test, deploy
  - Workaround available? → Document limitation
  - Critical? → Escalate to CTO

Timeline: Triage within 10 minutes
```

---

## Notification Channels

### Current Setup (MVP)
- Console logging in development
- localStorage persistence for historical data
- Manual checks via browser console

### Future Enhancements
- [ ] Sentry integration for automatic error reporting
- [ ] Slack webhook for critical alerts
- [ ] Email notifications for P0 events
- [ ] Status page updates
- [ ] PagerDuty integration for on-call

---

## Alert Severity Scoring

```
Severity Score = (errorRate * 50) + (latencyImpact * 30) + (userCount * 20)

Where:
  errorRate = % of requests erroring
  latencyImpact = (current_latency / target_latency - 1) * 100
  userCount = active sessions (1 for this SPA)

Interpretation:
  Score 0-20: Healthy (Green)
  Score 20-50: Degraded (Yellow)
  Score 50+: Unhealthy (Red)
```

---

## Baseline Metrics (Post-Deployment)

**Captured:** 2026-03-31 03:09 UTC
**Duration:** First 24 hours of production

| Metric | Value | Status |
|--------|-------|--------|
| Error Rate | 0% | Excellent |
| Avg Page Load | 38ms | Excellent |
| Uptime | 100% | Excellent |
| DOM Content Load | ~80ms | Good |
| LCP (Web Vital) | ~100ms | Good |
| FID (Web Vital) | ~10ms | Good |
| CLS (Web Vital) | ~0.01 | Good |

---

## Alert Testing

### Test Critical Alert

```javascript
// Simulate error spike
for (let i = 0; i < 100; i++) {
  ProductionMonitoringService.captureError(
    `Test error ${i}`,
    'testing',
    '',
    'medium'
  )
}

// Check health (should be degraded or unhealthy)
console.log(ProductionMonitoringService.getHealthStatus())
```

### Test Performance Alert

```javascript
// Simulate slow operation
for (let i = 0; i < 50; i++) {
  ProductionMonitoringService.trackMetric(
    'test_latency',
    5000 + Math.random() * 1000,  // 5-6 seconds
    'ms'
  )
}

// Check metrics
console.log(ProductionMonitoringService.getMetricsSummary())
```

---

## Maintenance

### Weekly Review
- [ ] Check alert log for any triggered rules
- [ ] Review false positives
- [ ] Adjust thresholds if needed

### Monthly Review
- [ ] Analyze alert patterns
- [ ] Update baseline if needed
- [ ] Review and update playbooks
- [ ] Test alert response procedures

### Quarterly Review
- [ ] Comprehensive alert strategy review
- [ ] Customer impact analysis
- [ ] SLO performance review
- [ ] Optimization opportunities

---

## References

- **Primary:** `PRODUCTION-MONITORING.md`
- **Implementation:** `src/services/ProductionMonitoringService.ts`
- **Health Calculation:** `ProductionMonitoringService.calculateHealthStatus()`

---

**Last Updated:** 2026-03-31
**Status:** ✅ Active and Monitoring
