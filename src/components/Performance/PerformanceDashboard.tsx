import { useState } from 'react'
import { PerformanceService } from '../../services/PerformanceService'
import { CachedStorageService } from '../../services/CachedStorageService'
import { StorageService } from '../../services/StorageService'
import { TestDataGenerator } from '../../utils/TestDataGenerator'
import './PerformanceDashboard.css'

export default function PerformanceDashboard({ onClose }: { onClose: () => void }) {
  const [report, setReport] = useState(() => PerformanceService.getReport())
  const [cacheStats, setCacheStats] = useState(() => CachedStorageService.getCacheStats())
  const [noteCount, setNoteCount] = useState(() => CachedStorageService.getAllNotes().length)

  const refreshStats = () => {
    setReport(PerformanceService.getReport())
    setCacheStats(CachedStorageService.getCacheStats())
    setNoteCount(CachedStorageService.getAllNotes().length)
  }

  const handleGenerateNotes = (count: number) => {
    const confirmed = confirm(
      `This will add ${count} test notes to your collection. Continue?`
    )
    if (!confirmed) return

    const startTime = PerformanceService.startTimer()

    const notes = TestDataGenerator.generateRealisticNotes(count)
    const existing = StorageService.getAllNotes()
    const allNotes = [...existing, ...notes]

    StorageService.saveNotes(allNotes)
    CachedStorageService.refreshCache()

    PerformanceService.endTimer(startTime, 'generateTestData', { count })

    alert(`Generated ${count} test notes successfully!`)
    refreshStats()
  }

  const handleClearMetrics = () => {
    PerformanceService.clearMetrics()
    refreshStats()
  }

  const handleRefreshCache = () => {
    CachedStorageService.refreshCache()
    refreshStats()
  }

  const handlePrintSummary = () => {
    PerformanceService.printSummary()
  }

  // Group metrics by operation
  const metricsByOperation = new Map<string, number[]>()
  report.metrics.forEach(m => {
    if (!metricsByOperation.has(m.operation)) {
      metricsByOperation.set(m.operation, [])
    }
    metricsByOperation.get(m.operation)!.push(m.duration)
  })

  const operationStats = Array.from(metricsByOperation.entries()).map(([operation, durations]) => {
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length
    const min = Math.min(...durations)
    const max = Math.max(...durations)
    return { operation, count: durations.length, avg, min, max }
  }).sort((a, b) => b.count - a.count)

  return (
    <div className="performance-dashboard-overlay" onClick={onClose}>
      <div className="performance-dashboard" onClick={(e) => e.stopPropagation()}>
        <div className="performance-header">
          <h2>Performance Dashboard</h2>
          <button onClick={onClose} className="close-btn" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="performance-content">
          {/* Summary Stats */}
          <div className="stats-section">
            <h3>Summary</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{noteCount}</div>
                <div className="stat-label">Total Notes</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{report.totalOperations}</div>
                <div className="stat-label">Operations Tracked</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{report.averageDuration.toFixed(2)}ms</div>
                <div className="stat-label">Avg Duration</div>
              </div>
            </div>
          </div>

          {/* Cache Stats */}
          <div className="stats-section">
            <h3>Cache Status</h3>
            <div className="cache-stats">
              <div className="cache-stat">
                <span className={`cache-indicator ${cacheStats.notesCached ? 'active' : 'inactive'}`} />
                Notes Cache: {cacheStats.notesCached ? 'Active' : 'Empty'}
              </div>
              <div className="cache-stat">
                <span className={`cache-indicator ${cacheStats.searchCached ? 'active' : 'inactive'}`} />
                Search Cache: {cacheStats.searchCached ? 'Active' : 'Empty'}
              </div>
              <div className="cache-stat">
                Metadata Cache: {cacheStats.metadataCacheSize} entries
              </div>
            </div>
          </div>

          {/* Operation Stats */}
          <div className="stats-section">
            <h3>Operations Performance</h3>
            {operationStats.length === 0 ? (
              <p className="empty-message">No operations tracked yet. Use the app to see metrics.</p>
            ) : (
              <div className="operations-table">
                <table>
                  <thead>
                    <tr>
                      <th>Operation</th>
                      <th>Count</th>
                      <th>Avg</th>
                      <th>Min</th>
                      <th>Max</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operationStats.map(stat => (
                      <tr key={stat.operation}>
                        <td className="operation-name">{stat.operation}</td>
                        <td>{stat.count}</td>
                        <td>{stat.avg.toFixed(2)}ms</td>
                        <td>{stat.min.toFixed(2)}ms</td>
                        <td>{stat.max.toFixed(2)}ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="actions-section">
            <h3>Test & Debug</h3>
            <div className="action-buttons">
              <button onClick={() => handleGenerateNotes(100)} className="btn-secondary">
                Generate 100 Notes
              </button>
              <button onClick={() => handleGenerateNotes(500)} className="btn-secondary">
                Generate 500 Notes
              </button>
              <button onClick={() => handleGenerateNotes(1000)} className="btn-secondary">
                Generate 1000 Notes
              </button>
              <button onClick={handleRefreshCache} className="btn-secondary">
                Refresh Cache
              </button>
              <button onClick={handlePrintSummary} className="btn-secondary">
                Print to Console
              </button>
              <button onClick={handleClearMetrics} className="btn-danger">
                Clear Metrics
              </button>
            </div>
          </div>

          {/* Performance Tips */}
          <div className="tips-section">
            <h3>Optimization Status</h3>
            <ul className="optimization-list">
              <li className="optimization-item enabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Virtual scrolling enabled (handles 1000+ notes)
              </li>
              <li className="optimization-item enabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                In-memory caching (reduces localStorage reads)
              </li>
              <li className="optimization-item enabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Search result caching (5s TTL)
              </li>
              <li className="optimization-item enabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Debounced saves (300ms delay)
              </li>
              <li className="optimization-item enabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Lazy content loading (metadata only in lists)
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
