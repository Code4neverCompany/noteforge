/**
 * PerformanceService - Tracks and reports performance metrics
 */

const METRICS_KEY = 'noteforge-performance-metrics'

export interface PerformanceMetric {
  operation: string
  duration: number
  timestamp: number
  metadata?: Record<string, unknown>
}

export interface PerformanceReport {
  totalOperations: number
  averageDuration: number
  metrics: PerformanceMetric[]
}

class PerformanceServiceClass {
  private metrics: PerformanceMetric[] = []
  private maxMetrics = 100

  /**
   * Start timing an operation
   */
  startTimer(): number {
    return performance.now()
  }

  /**
   * End timing and record metric
   */
  endTimer(startTime: number, operation: string, metadata?: Record<string, unknown>): void {
    const duration = performance.now() - startTime

    const metric: PerformanceMetric = {
      operation,
      duration,
      timestamp: Date.now(),
      metadata
    }

    this.metrics.push(metric)

    // Keep only last N metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics)
    }

    // Log to console in dev mode
    if (import.meta.env.DEV) {
      console.log(`[Performance] ${operation}: ${duration.toFixed(2)}ms`, metadata || '')
    }
  }

  /**
   * Measure an async operation
   */
  async measureAsync<T>(
    operation: string,
    fn: () => Promise<T>,
    metadata?: Record<string, unknown>
  ): Promise<T> {
    const startTime = this.startTimer()
    try {
      const result = await fn()
      this.endTimer(startTime, operation, metadata)
      return result
    } catch (error) {
      this.endTimer(startTime, `${operation} (error)`, metadata)
      throw error
    }
  }

  /**
   * Measure a sync operation
   */
  measure<T>(
    operation: string,
    fn: () => T,
    metadata?: Record<string, unknown>
  ): T {
    const startTime = this.startTimer()
    try {
      const result = fn()
      this.endTimer(startTime, operation, metadata)
      return result
    } catch (error) {
      this.endTimer(startTime, `${operation} (error)`, metadata)
      throw error
    }
  }

  /**
   * Get all metrics
   */
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics]
  }

  /**
   * Get metrics for a specific operation
   */
  getMetricsForOperation(operation: string): PerformanceMetric[] {
    return this.metrics.filter(m => m.operation === operation)
  }

  /**
   * Get performance report
   */
  getReport(operation?: string): PerformanceReport {
    const relevantMetrics = operation
      ? this.getMetricsForOperation(operation)
      : this.metrics

    const totalOperations = relevantMetrics.length
    const averageDuration = totalOperations > 0
      ? relevantMetrics.reduce((sum, m) => sum + m.duration, 0) / totalOperations
      : 0

    return {
      totalOperations,
      averageDuration,
      metrics: relevantMetrics
    }
  }

  /**
   * Save metrics to localStorage
   */
  saveMetrics(): void {
    try {
      localStorage.setItem(METRICS_KEY, JSON.stringify(this.metrics))
    } catch (error) {
      console.error('Failed to save performance metrics:', error)
    }
  }

  /**
   * Load metrics from localStorage
   */
  loadMetrics(): void {
    try {
      const data = localStorage.getItem(METRICS_KEY)
      if (data) {
        this.metrics = JSON.parse(data) as PerformanceMetric[]
      }
    } catch (error) {
      console.error('Failed to load performance metrics:', error)
    }
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics = []
    localStorage.removeItem(METRICS_KEY)
  }

  /**
   * Print summary to console
   */
  printSummary(): void {
    const operations = new Map<string, number[]>()

    this.metrics.forEach(metric => {
      if (!operations.has(metric.operation)) {
        operations.set(metric.operation, [])
      }
      operations.get(metric.operation)!.push(metric.duration)
    })

    console.group('Performance Summary')
    operations.forEach((durations, operation) => {
      const avg = durations.reduce((a, b) => a + b, 0) / durations.length
      const min = Math.min(...durations)
      const max = Math.max(...durations)
      console.log(`${operation}:`, {
        count: durations.length,
        avg: `${avg.toFixed(2)}ms`,
        min: `${min.toFixed(2)}ms`,
        max: `${max.toFixed(2)}ms`
      })
    })
    console.groupEnd()
  }
}

export const PerformanceService = new PerformanceServiceClass()
