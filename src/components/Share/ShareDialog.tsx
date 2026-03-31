import { useState } from 'react'
import type { SharePermission } from '../../types'
import { ShareService } from '../../services/ShareService'
import './ShareDialog.css'

interface ShareDialogProps {
  noteId: string
  noteTitle: string
  onClose: () => void
  onShareCreated?: () => void
}

export default function ShareDialog({ noteId, noteTitle, onClose, onShareCreated }: ShareDialogProps) {
  const [permission, setPermission] = useState<SharePermission>('view')
  const [expiryDays, setExpiryDays] = useState<number | null>(7)
  const [shareLink, setShareLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCreateShare = () => {
    const shareInfo = ShareService.createShare({
      noteId,
      permission,
      expiryDays,
    })

    setShareLink(shareInfo.url)
    onShareCreated?.()
  }

  const handleCopyLink = async () => {
    if (shareLink) {
      try {
        await navigator.clipboard.writeText(shareLink)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error('Failed to copy link:', error)
      }
    }
  }

  const handleReset = () => {
    setShareLink(null)
    setCopied(false)
    setPermission('view')
    setExpiryDays(7)
  }

  return (
    <div className="share-dialog-overlay" onClick={onClose}>
      <div className="share-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="share-dialog-header">
          <h2>Share Note</h2>
          <button className="share-dialog-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="share-dialog-body">
          <div className="share-note-title">
            {noteTitle || 'Untitled Note'}
          </div>

          {!shareLink ? (
            <>
              <div className="share-form-group">
                <label htmlFor="permission">Permission</label>
                <select
                  id="permission"
                  value={permission}
                  onChange={(e) => setPermission(e.target.value as SharePermission)}
                  className="share-select"
                >
                  <option value="view">View only</option>
                  <option value="edit">Can edit</option>
                </select>
                <p className="share-help-text">
                  {permission === 'view'
                    ? 'Recipients can view but not modify the note'
                    : 'Recipients can view and edit the note'}
                </p>
              </div>

              <div className="share-form-group">
                <label htmlFor="expiry">Link expiration</label>
                <select
                  id="expiry"
                  value={expiryDays === null ? 'never' : expiryDays}
                  onChange={(e) => {
                    const value = e.target.value
                    setExpiryDays(value === 'never' ? null : parseInt(value))
                  }}
                  className="share-select"
                >
                  <option value="1">1 day</option>
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                  <option value="never">Never expires</option>
                </select>
              </div>

              <div className="share-dialog-actions">
                <button className="share-btn share-btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button className="share-btn share-btn-primary" onClick={handleCreateShare}>
                  Create Share Link
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="share-success">
                <div className="share-success-icon">✓</div>
                <p className="share-success-text">Share link created!</p>
              </div>

              <div className="share-link-container">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="share-link-input"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <button
                  className="share-btn share-btn-copy"
                  onClick={handleCopyLink}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div className="share-info">
                <p><strong>Permission:</strong> {ShareService.getPermissionLabel(permission)}</p>
                <p><strong>Expires:</strong> {expiryDays ? `in ${expiryDays} days` : 'Never'}</p>
              </div>

              <div className="share-dialog-actions">
                <button className="share-btn share-btn-secondary" onClick={handleReset}>
                  Create Another
                </button>
                <button className="share-btn share-btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
