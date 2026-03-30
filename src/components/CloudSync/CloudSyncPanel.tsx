import { useState, useEffect } from 'react'
import { CloudSyncService, type Backup, type SyncStatus } from '../../services/CloudSyncService'

export function CloudSyncPanel() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    lastSync: null,
    enabled: false,
    autoSyncInterval: 300000,
    backupCount: 0
  })
  const [backups, setBackups] = useState<Backup[]>([])
  const [syncing, setSyncing] = useState(false)
  const [creatingBackup, setCreatingBackup] = useState(false)
  const [showBackups, setShowBackups] = useState(false)

  useEffect(() => {
    loadSyncStatus()
    loadBackups()
  }, [])

  const loadSyncStatus = () => {
    const status = CloudSyncService.getSyncStatus()
    setSyncStatus(status)
  }

  const loadBackups = () => {
    const allBackups = CloudSyncService.getAllBackups()
    setBackups(allBackups)
  }

  const handleToggleSync = () => {
    const newEnabled = !syncStatus.enabled
    CloudSyncService.setSyncEnabled(newEnabled)
    loadSyncStatus()
  }

  const handleManualSync = async () => {
    try {
      setSyncing(true)
      await CloudSyncService.performSync()
      loadSyncStatus()
      loadBackups()
    } catch (error) {
      console.error('Manual sync failed:', error)
      alert('Sync failed. Please try again.')
    } finally {
      setSyncing(false)
    }
  }

  const handleCreateBackup = async () => {
    try {
      setCreatingBackup(true)
      await CloudSyncService.createBackup('manual')
      loadBackups()
      loadSyncStatus()
    } catch (error) {
      console.error('Backup creation failed:', error)
      alert('Failed to create backup. Please try again.')
    } finally {
      setCreatingBackup(false)
    }
  }

  const handleRestoreBackup = async (backupId: string) => {
    if (!confirm('Are you sure you want to restore this backup? Current data will be backed up first.')) {
      return
    }

    try {
      await CloudSyncService.restoreBackup(backupId)
      window.location.reload() // Reload to reflect restored data
    } catch (error) {
      console.error('Restore failed:', error)
      alert('Failed to restore backup. Please try again.')
    }
  }

  const handleDeleteBackup = (backupId: string) => {
    if (!confirm('Are you sure you want to delete this backup?')) {
      return
    }

    CloudSyncService.deleteBackup(backupId)
    loadBackups()
    loadSyncStatus()
  }

  const handleExportBackup = (backupId: string) => {
    try {
      CloudSyncService.exportBackupFile(backupId)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Failed to export backup. Please try again.')
    }
  }

  const handleIntervalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const intervalMs = parseInt(e.target.value, 10)
    CloudSyncService.setAutoSyncInterval(intervalMs)
    loadSyncStatus()
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)

    if (seconds < 60) return `${seconds} seconds ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
    return `${Math.floor(seconds / 86400)} days ago`
  }

  return (
    <div className="space-y-6">
      {/* Sync Status */}
      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">Sync Status</h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-700 dark:text-gray-300">Auto-Sync</span>
            <button
              onClick={handleToggleSync}
              className={`px-4 py-2 rounded ${
                syncStatus.enabled
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
              }`}
            >
              {syncStatus.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {syncStatus.enabled && (
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Sync Interval</span>
              <select
                value={syncStatus.autoSyncInterval}
                onChange={handleIntervalChange}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value={60000}>1 minute</option>
                <option value={300000}>5 minutes</option>
                <option value={600000}>10 minutes</option>
                <option value={1800000}>30 minutes</option>
                <option value={3600000}>1 hour</option>
              </select>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-gray-700 dark:text-gray-300">Last Sync</span>
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              {syncStatus.lastSync ? formatTimeAgo(syncStatus.lastSync) : 'Never'}
            </span>
          </div>

          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded"
          >
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>

      {/* Backup Management */}
      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Backups ({syncStatus.backupCount})
          </h3>
          <button
            onClick={() => setShowBackups(!showBackups)}
            className="text-blue-500 hover:text-blue-600 text-sm"
          >
            {showBackups ? 'Hide' : 'Show'}
          </button>
        </div>

        <button
          onClick={handleCreateBackup}
          disabled={creatingBackup}
          className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded mb-3"
        >
          {creatingBackup ? 'Creating Backup...' : 'Create Manual Backup'}
        </button>

        {showBackups && backups.length > 0 && (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {backups.map(backup => (
              <div
                key={backup.id}
                className="bg-white dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {backup.id.startsWith('manual-') ? 'Manual' : 'Auto'} Backup
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {backup.notes.length} notes
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {formatTimestamp(backup.timestamp)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      {formatTimeAgo(backup.timestamp)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestoreBackup(backup.id)}
                      className="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded"
                      title="Restore"
                    >
                      Restore
                    </button>
                    <button
                      onClick={() => handleExportBackup(backup.id)}
                      className="px-2 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded"
                      title="Export"
                    >
                      Export
                    </button>
                    <button
                      onClick={() => handleDeleteBackup(backup.id)}
                      className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded"
                      title="Delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showBackups && backups.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-4">
            No backups yet. Create your first backup above.
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">About Cloud Sync</h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Auto-sync creates backups automatically at your chosen interval</li>
          <li>• Manual backups are preserved separately</li>
          <li>• Up to 10 most recent backups are kept automatically</li>
          <li>• Restoring a backup creates a safety backup first</li>
          <li>• Export backups to save them permanently outside the app</li>
        </ul>
      </div>
    </div>
  )
}
