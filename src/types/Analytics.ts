export type EventType =
  | 'note_created'
  | 'note_updated'
  | 'note_deleted'
  | 'search_performed'
  | 'advanced_search_performed'
  | 'note_opened'
  | 'tag_added'
  | 'tag_removed'
  | 'link_created'
  | 'export_performed'
  | 'import_performed'
  | 'session_started'
  | 'session_ended';

export interface AnalyticsEvent {
  id: string;
  type: EventType;
  timestamp: number;
  sessionId: string;
  metadata?: Record<string, unknown>;
}

export interface SessionData {
  id: string;
  startTime: number;
  endTime?: number;
  eventsCount: number;
  lastActivityTime: number;
}

export interface AnalyticsMetrics {
  totalNotes: number;
  notesCreatedToday: number;
  notesCreatedThisWeek: number;
  notesCreatedThisMonth: number;
  totalSearches: number;
  searchesToday: number;
  averageNotesPerDay: number;
  totalSessions: number;
  averageSessionDuration: number;
  mostUsedTags: Array<{ tag: string; count: number }>;
  activityByHour: Record<number, number>;
  eventsByType: Record<EventType, number>;
}

export interface AnalyticsData {
  events: AnalyticsEvent[];
  sessions: SessionData[];
  metrics: AnalyticsMetrics;
}
