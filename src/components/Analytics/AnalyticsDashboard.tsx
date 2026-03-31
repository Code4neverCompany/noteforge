import { useState } from 'react'
import { AnalyticsService } from '../../services/AnalyticsService'
import type { AnalyticsMetrics } from '../../types'
import './AnalyticsDashboard.css'

export default function AnalyticsDashboard({ onClose }: { onClose: () => void }) {
  const [metrics, setMetrics] = useState<AnalyticsMetrics>(() => AnalyticsService.getMetrics())

  const refreshMetrics = () => {
    setMetrics(AnalyticsService.getMetrics())
  }

  const handleClearAnalytics = () => {
    const confirmed = confirm(
      'This will clear all analytics data. This action cannot be undone. Continue?'
    )
    if (!confirmed) return

    AnalyticsService.clearAllAnalytics()
    refreshMetrics()
    alert('Analytics data cleared successfully!')
  }

  const formatDuration = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  // Find peak activity hour
  const peakHour = Object.entries(metrics.activityByHour)
    .sort(([, a]: [string, number], [, b]: [string, number]) => (b as number) - (a as number))[0]
  const peakHourFormatted = peakHour
    ? `${(peakHour[0] as string).padStart(2, '0')}:00`
    : 'N/A'

  // Get top 5 event types
  const topEventTypes = Object.entries(metrics.eventsByType)
    .sort(([, a]: [string, number], [, b]: [string, number]) => (b as number) - (a as number))
    .slice(0, 5)

  return (
    <div className="analytics-dashboard-overlay" onClick={onClose}>
      <div className="analytics-dashboard" onClick={(e) => e.stopPropagation()}>
        <div className="analytics-header">
          <h2>Analytics Dashboard</h2>
          <button onClick={onClose} className="close-btn" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="analytics-content">
          {/* Summary Stats */}
          <div className="stats-section">
            <h3>Summary</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{metrics.totalNotes}</div>
                <div className="stat-label">Total Notes</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{metrics.totalSessions}</div>
                <div className="stat-label">Total Sessions</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{metrics.totalSearches}</div>
                <div className="stat-label">Total Searches</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{metrics.averageNotesPerDay.toFixed(1)}</div>
                <div className="stat-label">Avg Notes/Day</div>
              </div>
            </div>
          </div>

          {/* Note Creation Metrics */}
          <div className="stats-section">
            <h3>Note Creation</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{metrics.notesCreatedToday}</div>
                <div className="stat-label">Created Today</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{metrics.notesCreatedThisWeek}</div>
                <div className="stat-label">Created This Week</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{metrics.notesCreatedThisMonth}</div>
                <div className="stat-label">Created This Month</div>
              </div>
            </div>
          </div>

          {/* Search & Session Metrics */}
          <div className="stats-section">
            <h3>Activity</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{metrics.searchesToday}</div>
                <div className="stat-label">Searches Today</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatDuration(metrics.averageSessionDuration)}</div>
                <div className="stat-label">Avg Session Duration</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{peakHourFormatted}</div>
                <div className="stat-label">Peak Activity Hour</div>
              </div>
            </div>
          </div>

          {/* Most Used Tags */}
          {metrics.mostUsedTags.length > 0 && (
            <div className="stats-section">
              <h3>Most Used Tags</h3>
              <div className="tags-list">
                {metrics.mostUsedTags.slice(0, 10).map(({ tag, count }: { tag: string; count: number }) => (
                  <div key={tag} className="tag-item">
                    <span className="tag-name">#{tag}</span>
                    <span className="tag-count">{count} notes</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Event Types */}
          {topEventTypes.length > 0 && (
            <div className="stats-section">
              <h3>Top Activities</h3>
              <div className="events-list">
                {topEventTypes.map(([type, count]: [string, number]) => (
                  <div key={type} className="event-item">
                    <span className="event-type">{(type as string).replace(/_/g, ' ')}</span>
                    <span className="event-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activity by Hour Chart */}
          <div className="stats-section">
            <h3>Activity by Hour</h3>
            <div className="hour-chart">
              {Object.entries(metrics.activityByHour).map(([hour, count]: [string, number]) => {
                const maxCount = Math.max(...(Object.values(metrics.activityByHour) as number[]))
                const height = maxCount > 0 ? (count / maxCount) * 100 : 0
                return (
                  <div key={hour} className="hour-bar-container">
                    <div
                      className="hour-bar"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${hour}:00 - ${count} events`}
                    />
                    <div className="hour-label">{hour}</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="stats-section">
            <h3>Actions</h3>
            <div className="action-buttons">
              <button onClick={refreshMetrics} className="btn-primary">
                Refresh Metrics
              </button>
              <button onClick={handleClearAnalytics} className="btn-danger">
                Clear All Analytics
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
