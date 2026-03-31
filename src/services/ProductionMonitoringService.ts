/**
 * Production Monitoring Service
 * Tracks errors, performance metrics, and health status
 * Sends data to monitoring endpoints for alerting
 */

export interface MetricData {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ErrorReport {
  id: string;
  message: string;
  stack?: string;
  context: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  url: string;
  userAgent: string;
  metadata?: Record<string, unknown>;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: number;
  metrics: {
    errorRate: number; // percentage
    avgLatency: number; // milliseconds
    uptime: number; // percentage
    activeUsers: number;
  };
  lastError?: {
    message: string;
    timestamp: number;
  };
}

const METRICS_STORAGE_KEY = 'noteforge-prod-metrics';
const ERRORS_STORAGE_KEY = 'noteforge-prod-errors';
const HEALTH_CHECK_INTERVAL = 60000; // 1 minute
const METRICS_BATCH_SIZE = 50;
const ERROR_BATCH_SIZE = 20;

export class ProductionMonitoringService {
  private static metricsBuffer: MetricData[] = [];
  private static errorsBuffer: ErrorReport[] = [];
  private static sessionStartTime = Date.now();
  private static requestCount = 0;
  private static errorCount = 0;
  private static lastHealthCheckTime = Date.now();
  private static healthCheckInterval: number | null = null;

  /**
   * Initialize production monitoring
   * Sets up error handlers and Web Vitals tracking
   */
  static initialize(): void {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.captureError(
        event.message,
        event.filename + ':' + event.lineno + ':' + event.colno,
        event.error?.stack || '',
        'uncaught_error'
      );
    });

    // Unhandled rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(
        String(event.reason),
        'unhandled_rejection',
        event.reason?.stack || '',
        'unhandled_rejection'
      );
    });

    // Track page visibility for uptime calculation
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.trackMetric('page_visibility_change', 1, 'count', { visible: true });
      }
    });

    // Load persisted data
    this.loadFromStorage();

    // Start health check interval
    this.startHealthChecks();

    // Web Vitals tracking
    this.trackWebVitals();

    // Periodic metric reporting
    setInterval(() => this.reportMetrics(), 30000); // Every 30 seconds
  }

  /**
   * Capture and report errors
   */
  static captureError(
    message: string,
    context: string,
    stack?: string,
    severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ): void {
    this.errorCount++;

    const error: ErrorReport = {
      id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      message,
      stack,
      context,
      severity,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      metadata: {
        sessionDuration: Date.now() - this.sessionStartTime,
        errorCount: this.errorCount,
      },
    };

    this.errorsBuffer.push(error);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[Production Monitoring] ${severity.toUpperCase()}:`, {
        message,
        context,
        stack,
      });
    }

    // Report critical errors immediately
    if (severity === 'critical') {
      this.reportError(error);
    }

    // Persist to storage
    this.persistToStorage();

    // Check if buffer is full
    if (this.errorsBuffer.length >= ERROR_BATCH_SIZE) {
      this.reportErrors();
    }
  }

  /**
   * Track a custom metric
   */
  static trackMetric(
    name: string,
    value: number,
    unit: string = 'ms',
    metadata?: Record<string, unknown>
  ): void {
    this.requestCount++;

    const metric: MetricData = {
      name,
      value,
      unit,
      timestamp: Date.now(),
      metadata,
    };

    this.metricsBuffer.push(metric);

    // Persist to storage
    this.persistToStorage();

    // Check if buffer is full
    if (this.metricsBuffer.length >= METRICS_BATCH_SIZE) {
      this.reportMetrics();
    }
  }

  /**
   * Track Web Vitals (Core Web Vitals)
   */
  private static trackWebVitals(): void {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          this.trackMetric('web_vital_lcp', lastEntry.startTime, 'ms', {
            vital: 'LCP',
          });
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // LCP not supported
      }

      // First Input Delay (FID) / Interaction to Next Paint (INP)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.trackMetric('web_vital_fid', entry.processingDuration, 'ms', {
              vital: 'FID/INP',
            });
          }
        });
        fidObserver.observe({
          entryTypes: ['first-input', 'input'],
        });
      } catch (e) {
        // FID not supported
      }

      // Cumulative Layout Shift (CLS)
      try {
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              this.trackMetric('web_vital_cls', (entry as any).value, 'score', {
                vital: 'CLS',
              });
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        // CLS not supported
      }
    }

    // Page load time
    if (document.readyState === 'loading') {
      window.addEventListener('load', () => {
        const loadTime =
          performance.timing.loadEventEnd - performance.timing.navigationStart;
        this.trackMetric('page_load_time', loadTime, 'ms');
      });
    } else {
      const loadTime =
        performance.timing.loadEventEnd - performance.timing.navigationStart;
      if (loadTime > 0) {
        this.trackMetric('page_load_time', loadTime, 'ms');
      }
    }

    // DOM Content Loaded time
    if ('PerformanceTiming' in window) {
      const dcl = performance.timing.domContentLoadedEventEnd;
      const nav = performance.timing.navigationStart;
      if (dcl && nav) {
        this.trackMetric('dom_content_loaded_time', dcl - nav, 'ms');
      }
    }
  }

  /**
   * Start health check interval
   */
  private static startHealthChecks(): void {
    this.healthCheckInterval = window.setInterval(() => {
      const health = this.calculateHealthStatus();

      // Log health status
      if (process.env.NODE_ENV === 'development') {
        console.info('[Production Monitoring] Health Check:', health);
      }

      // Alert on degradation
      if (health.status !== 'healthy' && health.lastError) {
        this.trackMetric('health_check_alert', 1, 'count', {
          status: health.status,
          errorRate: health.metrics.errorRate,
        });
      }
    }, HEALTH_CHECK_INTERVAL);
  }

  /**
   * Calculate current health status
   */
  static calculateHealthStatus(): HealthStatus {
    const now = Date.now();
    const sessionDuration = now - this.sessionStartTime;
    const errorRate =
      this.requestCount > 0
        ? (this.errorCount / this.requestCount) * 100
        : 0;

    // Calculate average latency from recent metrics
    const recentMetrics = this.metricsBuffer.filter(
      (m) => m.timestamp > now - 60000
    );
    const avgLatency =
      recentMetrics.length > 0
        ? recentMetrics.reduce((sum, m) => sum + m.value, 0) /
          recentMetrics.length
        : 0;

    const uptime =
      errorRate < 0.5 && avgLatency < 2000 ? 99.5 : 100 - errorRate;

    // Determine health status based on metrics
    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (errorRate > 5 || avgLatency > 5000) {
      status = 'unhealthy';
    } else if (errorRate > 0.5 || avgLatency > 2000) {
      status = 'degraded';
    }

    return {
      status,
      timestamp: now,
      metrics: {
        errorRate: parseFloat(errorRate.toFixed(2)),
        avgLatency: Math.round(avgLatency),
        uptime: parseFloat(uptime.toFixed(2)),
        activeUsers: 1, // Single user in browser context
      },
      lastError: this.errorsBuffer[this.errorsBuffer.length - 1],
    };
  }

  /**
   * Get current health status
   */
  static getHealthStatus(): HealthStatus {
    return this.calculateHealthStatus();
  }

  /**
   * Report metrics to monitoring service
   */
  private static reportMetrics(): void {
    if (this.metricsBuffer.length === 0) return;

    const batch = this.metricsBuffer.splice(0, METRICS_BATCH_SIZE);

    // Send to monitoring endpoint (if configured)
    this.sendToMonitoring('/api/metrics', {
      metrics: batch,
      timestamp: Date.now(),
      sessionId: this.getSessionId(),
    });

    this.persistToStorage();
  }

  /**
   * Report errors to monitoring service
   */
  private static reportErrors(): void {
    if (this.errorsBuffer.length === 0) return;

    const batch = this.errorsBuffer.splice(0, ERROR_BATCH_SIZE);

    // Send to monitoring endpoint (if configured)
    this.sendToMonitoring('/api/errors', {
      errors: batch,
      timestamp: Date.now(),
      sessionId: this.getSessionId(),
    });

    this.persistToStorage();
  }

  /**
   * Report a single error immediately
   */
  private static reportError(error: ErrorReport): void {
    this.sendToMonitoring('/api/errors', {
      errors: [error],
      timestamp: Date.now(),
      sessionId: this.getSessionId(),
    });
  }

  /**
   * Send data to monitoring endpoint
   */
  private static sendToMonitoring(
    endpoint: string,
    data: Record<string, unknown>
  ): void {
    // Check if monitoring is enabled (via environment or config)
    const monitoringEnabled =
      process.env.REACT_APP_MONITORING_ENABLED === 'true' ||
      process.env.VITE_MONITORING_ENABLED === 'true';

    if (!monitoringEnabled) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Production Monitoring] Would send to', endpoint, data);
      }
      return;
    }

    // Use beacon API for better reliability
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        endpoint,
        JSON.stringify(data)
      );
    } else {
      // Fallback to fetch
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => {
        // Silently fail if endpoint not available
      });
    }
  }

  /**
   * Get session ID (use analytics session if available)
   */
  private static getSessionId(): string {
    try {
      const sessionId = localStorage.getItem('noteforge-current-session');
      return sessionId || `session-${this.sessionStartTime}`;
    } catch {
      return `session-${this.sessionStartTime}`;
    }
  }

  /**
   * Persist buffered data to storage
   */
  private static persistToStorage(): void {
    try {
      localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(this.metricsBuffer.slice(-100)));
      localStorage.setItem(ERRORS_STORAGE_KEY, JSON.stringify(this.errorsBuffer.slice(-50)));
    } catch (e) {
      // Storage quota exceeded, silently continue
    }
  }

  /**
   * Load persisted data from storage
   */
  private static loadFromStorage(): void {
    try {
      const metrics = localStorage.getItem(METRICS_STORAGE_KEY);
      const errors = localStorage.getItem(ERRORS_STORAGE_KEY);

      if (metrics) {
        this.metricsBuffer = JSON.parse(metrics);
      }
      if (errors) {
        this.errorsBuffer = JSON.parse(errors);
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Get metrics summary
   */
  static getMetricsSummary() {
    return {
      totalMetrics: this.metricsBuffer.length,
      totalErrors: this.errorsBuffer.length,
      errorRate: this.requestCount > 0 ? (this.errorCount / this.requestCount) * 100 : 0,
      sessionDuration: Date.now() - this.sessionStartTime,
    };
  }

  /**
   * Clear all monitoring data
   */
  static clearAll(): void {
    this.metricsBuffer = [];
    this.errorsBuffer = [];
    this.errorCount = 0;
    this.requestCount = 0;
    try {
      localStorage.removeItem(METRICS_STORAGE_KEY);
      localStorage.removeItem(ERRORS_STORAGE_KEY);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Cleanup on app unload
   */
  static destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    // Report any remaining buffered data
    if (this.metricsBuffer.length > 0) {
      this.reportMetrics();
    }
    if (this.errorsBuffer.length > 0) {
      this.reportErrors();
    }
  }
}
