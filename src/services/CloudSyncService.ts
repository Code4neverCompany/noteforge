import type { Note } from '../types'

const BACKUP_KEY_PREFIX = 'noteforge-backup-'
const LAST_SYNC_KEY = 'noteforge-last-sync'
const SYNC_ENABLED_KEY = 'noteforge-sync-enabled'
const AUTO_SYNC_INTERVAL_KEY = 'noteforge-auto-sync-interval'
const MAX_BACKUPS = 10

export interface Backup {
  id: string
  timestamp: number
  notes: Note[]
  version: string
}

export interface SyncStatus {
  lastSync: number | null
  enabled: boolean
  autoSyncInterval: number
  backupCount: number
}

export interface ConflictResolution {
  strategy: 'local' | 'remote' | 'merge'
  notes: Note[]
}

export class CloudSyncService {
  private static syncInProgress = false
  private static autoSyncTimer: number | null = null

  static isSyncEnabled(): boolean {
    try {
      const enabled = localStorage.getItem(SYNC_ENABLED_KEY)
      return enabled === 'true'
    } catch {
      return false
    }
  }

  static setSyncEnabled(enabled: boolean): void {
    try {
      localStorage.setItem(SYNC_ENABLED_KEY, String(enabled))
      if (enabled) {
        this.startAutoSync()
      } else {
        this.stopAutoSync()
      }
    } catch (error) {
      console.error('Failed to set sync enabled status:', error)
    }
  }

  static getAutoSyncInterval(): number {
    try {
      const interval = localStorage.getItem(AUTO_SYNC_INTERVAL_KEY)
      return interval ? parseInt(interval, 10) : 300000 // Default: 5 minutes
    } catch {
      return 300000
    }
  }

  static setAutoSyncInterval(intervalMs: number): void {
    try {
      localStorage.setItem(AUTO_SYNC_INTERVAL_KEY, String(intervalMs))
      if (this.isSyncEnabled()) {
        this.stopAutoSync()
        this.startAutoSync()
      }
    } catch (error) {
      console.error('Failed to set auto-sync interval:', error)
    }
  }

  static startAutoSync(): void {
    if (this.autoSyncTimer !== null) {
      this.stopAutoSync()
    }

    const interval = this.getAutoSyncInterval()
    this.autoSyncTimer = window.setInterval(() => {
      if (this.isSyncEnabled()) {
        this.performSync().catch(error => {
          console.error('Auto-sync failed:', error)
        })
      }
    }, interval)
  }

  static stopAutoSync(): void {
    if (this.autoSyncTimer !== null) {
      clearInterval(this.autoSyncTimer)
      this.autoSyncTimer = null
    }
  }

  static async performSync(): Promise<void> {
    if (this.syncInProgress) {
      console.log('Sync already in progress, skipping...')
      return
    }

    try {
      this.syncInProgress = true

      // Create automatic backup before sync
      await this.createBackup('auto')

      // Update last sync timestamp
      localStorage.setItem(LAST_SYNC_KEY, String(Date.now()))

      console.log('Sync completed successfully')
    } catch (error) {
      console.error('Sync failed:', error)
      throw error
    } finally {
      this.syncInProgress = false
    }
  }

  static async createBackup(type: 'manual' | 'auto' = 'manual'): Promise<string> {
    try {
      const notesData = localStorage.getItem('noteforge-notes')
      const notes: Note[] = notesData ? JSON.parse(notesData) : []

      const backupId = `${type}-${Date.now()}`
      const backup: Backup = {
        id: backupId,
        timestamp: Date.now(),
        notes,
        version: '1.0.0'
      }

      localStorage.setItem(BACKUP_KEY_PREFIX + backupId, JSON.stringify(backup))

      // Clean up old backups
      this.cleanupOldBackups()

      return backupId
    } catch (error) {
      console.error('Failed to create backup:', error)
      throw new Error('Failed to create backup')
    }
  }

  static getAllBackups(): Backup[] {
    try {
      const backups: Backup[] = []

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(BACKUP_KEY_PREFIX)) {
          const backupData = localStorage.getItem(key)
          if (backupData) {
            try {
              const backup = JSON.parse(backupData) as Backup
              backups.push(backup)
            } catch {
              // Skip invalid backup
            }
          }
        }
      }

      return backups.sort((a, b) => b.timestamp - a.timestamp)
    } catch (error) {
      console.error('Failed to get backups:', error)
      return []
    }
  }

  static getBackup(backupId: string): Backup | null {
    try {
      const backupData = localStorage.getItem(BACKUP_KEY_PREFIX + backupId)
      if (!backupData) return null
      return JSON.parse(backupData) as Backup
    } catch (error) {
      console.error('Failed to get backup:', error)
      return null
    }
  }

  static async restoreBackup(backupId: string): Promise<void> {
    try {
      const backup = this.getBackup(backupId)
      if (!backup) {
        throw new Error('Backup not found')
      }

      // Create a backup of current state before restoring
      await this.createBackup('manual')

      // Restore notes
      localStorage.setItem('noteforge-notes', JSON.stringify(backup.notes))

      console.log('Backup restored successfully')
    } catch (error) {
      console.error('Failed to restore backup:', error)
      throw new Error('Failed to restore backup')
    }
  }

  static deleteBackup(backupId: string): void {
    try {
      localStorage.removeItem(BACKUP_KEY_PREFIX + backupId)
    } catch (error) {
      console.error('Failed to delete backup:', error)
    }
  }

  static cleanupOldBackups(): void {
    try {
      const backups = this.getAllBackups()

      if (backups.length > MAX_BACKUPS) {
        const toDelete = backups.slice(MAX_BACKUPS)
        toDelete.forEach(backup => {
          this.deleteBackup(backup.id)
        })
      }
    } catch (error) {
      console.error('Failed to cleanup old backups:', error)
    }
  }

  static getSyncStatus(): SyncStatus {
    try {
      const lastSyncStr = localStorage.getItem(LAST_SYNC_KEY)
      const lastSync = lastSyncStr ? parseInt(lastSyncStr, 10) : null

      return {
        lastSync,
        enabled: this.isSyncEnabled(),
        autoSyncInterval: this.getAutoSyncInterval(),
        backupCount: this.getAllBackups().length
      }
    } catch (error) {
      console.error('Failed to get sync status:', error)
      return {
        lastSync: null,
        enabled: false,
        autoSyncInterval: 300000,
        backupCount: 0
      }
    }
  }

  static resolveConflicts(localNotes: Note[], remoteNotes: Note[]): ConflictResolution {
    // Last-write-wins strategy for MVP
    const localMap = new Map(localNotes.map(note => [note.id, note]))
    const remoteMap = new Map(remoteNotes.map(note => [note.id, note]))

    const merged: Note[] = []
    const allIds = new Set([...Array.from(localMap.keys()), ...Array.from(remoteMap.keys())])

    allIds.forEach(id => {
      const local = localMap.get(id)
      const remote = remoteMap.get(id)

      if (local && remote) {
        // Both exist - use most recent
        merged.push(local.updatedAt > remote.updatedAt ? local : remote)
      } else if (local) {
        merged.push(local)
      } else if (remote) {
        merged.push(remote)
      }
    })

    return {
      strategy: 'merge',
      notes: merged
    }
  }

  static exportBackupFile(backupId: string): void {
    try {
      const backup = this.getBackup(backupId)
      if (!backup) {
        throw new Error('Backup not found')
      }

      const dataStr = JSON.stringify(backup, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)

      const link = document.createElement('a')
      link.href = url
      link.download = `noteforge-backup-${new Date(backup.timestamp).toISOString()}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to export backup:', error)
      throw new Error('Failed to export backup')
    }
  }
}
