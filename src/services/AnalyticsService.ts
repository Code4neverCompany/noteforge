import type {
  EventType,
  AnalyticsEvent,
  SessionData,
  AnalyticsMetrics,
  AnalyticsData,
} from '../types'
import { StorageService } from './StorageService'

const ANALYTICS_EVENTS_KEY = 'noteforge-analytics-events'
const ANALYTICS_SESSIONS_KEY = 'noteforge-analytics-sessions'
const CURRENT_SESSION_KEY = 'noteforge-current-session'
const SESSION_TIMEOUT_MS = 30 * 60 * 1000 // 30 minutes

export class AnalyticsService {
  private static currentSessionId: string | null = null

  // Event tracking
  static trackEvent(type: EventType, metadata?: Record<string, unknown>): void {
    try {
      const sessionId = this.getCurrentSessionId()
      const event: AnalyticsEvent = {
        id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        timestamp: Date.now(),
        sessionId,
        metadata,
      }

      const events = this.getAllEvents()
      events.push(event)
      localStorage.setItem(ANALYTICS_EVENTS_KEY, JSON.stringify(events))

      // Update session activity
      this.updateSessionActivity()
    } catch (error) {
      console.error('Failed to track analytics event:', error)
    }
  }

  static getAllEvents(): AnalyticsEvent[] {
    try {
      const data = localStorage.getItem(ANALYTICS_EVENTS_KEY)
      if (!data) return []
      return JSON.parse(data) as AnalyticsEvent[]
    } catch (error) {
      console.error('Failed to load analytics events:', error)
      return []
    }
  }

  static clearEvents(): void {
    try {
      localStorage.removeItem(ANALYTICS_EVENTS_KEY)
    } catch (error) {
      console.error('Failed to clear analytics events:', error)
    }
  }

  // Session management
  static startSession(): string {
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    this.currentSessionId = sessionId

    const session: SessionData = {
      id: sessionId,
      startTime: Date.now(),
      eventsCount: 0,
      lastActivityTime: Date.now(),
    }

    const sessions = this.getAllSessions()
    sessions.push(session)
    localStorage.setItem(ANALYTICS_SESSIONS_KEY, JSON.stringify(sessions))
    localStorage.setItem(CURRENT_SESSION_KEY, sessionId)

    this.trackEvent('session_started')
    return sessionId
  }

  static getCurrentSessionId(): string {
    if (this.currentSessionId) {
      return this.currentSessionId
    }

    // Try to resume existing session
    const storedSessionId = localStorage.getItem(CURRENT_SESSION_KEY)
    if (storedSessionId) {
      const sessions = this.getAllSessions()
      const session = sessions.find(s => s.id === storedSessionId)

      // Check if session is still active (within timeout)
      if (session && Date.now() - session.lastActivityTime < SESSION_TIMEOUT_MS) {
        this.currentSessionId = storedSessionId
        return storedSessionId
      }
    }

    // Start new session
    return this.startSession()
  }

  static updateSessionActivity(): void {
    const sessionId = this.getCurrentSessionId()
    const sessions = this.getAllSessions()
    const sessionIndex = sessions.findIndex(s => s.id === sessionId)

    if (sessionIndex !== -1) {
      sessions[sessionIndex].lastActivityTime = Date.now()
      sessions[sessionIndex].eventsCount++
      localStorage.setItem(ANALYTICS_SESSIONS_KEY, JSON.stringify(sessions))
    }
  }

  static endSession(): void {
    if (!this.currentSessionId) return

    const sessions = this.getAllSessions()
    const sessionIndex = sessions.findIndex(s => s.id === this.currentSessionId)

    if (sessionIndex !== -1) {
      sessions[sessionIndex].endTime = Date.now()
      localStorage.setItem(ANALYTICS_SESSIONS_KEY, JSON.stringify(sessions))
    }

    this.trackEvent('session_ended')
    localStorage.removeItem(CURRENT_SESSION_KEY)
    this.currentSessionId = null
  }

  static getAllSessions(): SessionData[] {
    try {
      const data = localStorage.getItem(ANALYTICS_SESSIONS_KEY)
      if (!data) return []
      return JSON.parse(data) as SessionData[]
    } catch (error) {
      console.error('Failed to load analytics sessions:', error)
      return []
    }
  }

  static clearSessions(): void {
    try {
      localStorage.removeItem(ANALYTICS_SESSIONS_KEY)
      localStorage.removeItem(CURRENT_SESSION_KEY)
      this.currentSessionId = null
    } catch (error) {
      console.error('Failed to clear analytics sessions:', error)
    }
  }

  // Metrics calculation
  static getMetrics(): AnalyticsMetrics {
    const events = this.getAllEvents()
    const sessions = this.getAllSessions()
    const notes = StorageService.getAllNotes()

    const now = Date.now()
    const oneDayAgo = now - 24 * 60 * 60 * 1000
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000

    // Note creation metrics
    const notesCreatedToday = notes.filter(n => n.createdAt >= oneDayAgo).length
    const notesCreatedThisWeek = notes.filter(n => n.createdAt >= oneWeekAgo).length
    const notesCreatedThisMonth = notes.filter(n => n.createdAt >= oneMonthAgo).length

    // Search metrics
    const searchEvents = events.filter(e =>
      e.type === 'search_performed' || e.type === 'advanced_search_performed'
    )
    const searchesToday = searchEvents.filter(e => e.timestamp >= oneDayAgo).length

    // Average notes per day
    const oldestNote = notes.length > 0
      ? Math.min(...notes.map(n => n.createdAt))
      : now
    const daysSinceFirstNote = Math.max(1, Math.ceil((now - oldestNote) / (24 * 60 * 60 * 1000)))
    const averageNotesPerDay = notes.length / daysSinceFirstNote

    // Session metrics
    const completedSessions = sessions.filter(s => s.endTime)
    const averageSessionDuration = completedSessions.length > 0
      ? completedSessions.reduce((sum, s) => sum + (s.endTime! - s.startTime), 0) / completedSessions.length
      : 0

    // Most used tags
    const tagCounts = new Map<string, number>()
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
      })
    })
    const mostUsedTags = Array.from(tagCounts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Activity by hour
    const activityByHour: Record<number, number> = {}
    for (let i = 0; i < 24; i++) {
      activityByHour[i] = 0
    }
    events.forEach(event => {
      const hour = new Date(event.timestamp).getHours()
      activityByHour[hour]++
    })

    // Events by type
    const eventsByType: Record<EventType, number> = {} as Record<EventType, number>
    events.forEach(event => {
      eventsByType[event.type] = (eventsByType[event.type] || 0) + 1
    })

    return {
      totalNotes: notes.length,
      notesCreatedToday,
      notesCreatedThisWeek,
      notesCreatedThisMonth,
      totalSearches: searchEvents.length,
      searchesToday,
      averageNotesPerDay: parseFloat(averageNotesPerDay.toFixed(2)),
      totalSessions: sessions.length,
      averageSessionDuration: Math.round(averageSessionDuration / 1000), // Convert to seconds
      mostUsedTags,
      activityByHour,
      eventsByType,
    }
  }

  static getAnalyticsData(): AnalyticsData {
    return {
      events: this.getAllEvents(),
      sessions: this.getAllSessions(),
      metrics: this.getMetrics(),
    }
  }

  static clearAllAnalytics(): void {
    this.clearEvents()
    this.clearSessions()
  }

  // Initialize analytics on app load
  static initialize(): void {
    // Ensure current session is active
    this.getCurrentSessionId()

    // Set up beforeunload to end session
    window.addEventListener('beforeunload', () => {
      this.endSession()
    })

    // Set up periodic session check (every 5 minutes)
    setInterval(() => {
      this.updateSessionActivity()
    }, 5 * 60 * 1000)
  }
}
