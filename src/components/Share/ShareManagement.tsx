import { useState, useEffect, useMemo, useCallback } from 'react'
import type { Share } from '../../types'
import { ShareService } from '../../services/ShareService'
import './ShareManagement.css'

interface ShareManagementProps {
  noteId: string
  onClose: () => void
  onSharesChanged?: () => void
}

export default function ShareManagement({ noteId, onClose, onSharesChanged }: ShareManagementProps) {
  const [shares, setShares] = useState<Share[]>([])
  const [revoking, setRevoking] = useState<string | null>(null)

  const loadShares = useCallback(() => {
    const noteShares = ShareService.getSharesByNoteId(noteId)
    setShares(noteShares)
  }, [noteId])

  useEffect(() => {
    loadShares()
  }, [loadShares])

  const handleRevoke = async (shareId: string) => {
    setRevoking(shareId)

    setTimeout(() => {
      ShareService.revokeShare(shareId)
      loadShares()
      setRevoking(null)
      onSharesChanged?.()
    }, 300)
  }

  const handleCopyLink = async (token: string) => {
    const url = `${window.location.origin}/share/${token}`
    try {
      await navigator.clipboard.writeText(url)
    } catch (error) {
      console.error('Failed to copy link:', error)
    }
  }

  const { activeShares, inactiveShares } = useMemo(() => {
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now()
    const isExpired = (share: Share): boolean => {
      return share.expiresAt !== null && share.expiresAt < now
    }

    return {
      activeShares: shares.filter(s => s.isActive && !isExpired(s)),
      inactiveShares: shares.filter(s => !s.isActive || isExpired(s))
    }
  }, [shares])

  return (
    <div className="share-mgmt-overlay" onClick={onClose}>
      <div className="share-mgmt-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="share-mgmt-header">
          <h2>Manage Shares</h2>
          <button className="share-mgmt-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="share-mgmt-body">
          {shares.length === 0 ? (
            <div className="share-mgmt-empty">
              <p>No shares created yet</p>
              <p className="share-mgmt-empty-hint">
                Create a share link to collaborate with others
              </p>
            </div>
          ) : (
            <>
              {activeShares.length > 0 && (
                <div className="share-mgmt-section">
                  <h3 className="share-mgmt-section-title">Active Shares ({activeShares.length})</h3>
                  <div className="share-list">
                    {activeShares.map(share => (
                      <div key={share.id} className="share-item">
                        <div className="share-item-header">
                          <span className={`share-permission ${share.permission}`}>
                            {ShareService.getPermissionLabel(share.permission)}
                          </span>
                          <span className="share-expiry">
                            {ShareService.formatExpiryDate(share.expiresAt)}
                          </span>
                        </div>

                        <div className="share-item-stats">
                          <span>Created {new Date(share.createdAt).toLocaleDateString()}</span>
                          {share.accessCount > 0 && (
                            <span>{share.accessCount} access{share.accessCount !== 1 ? 'es' : ''}</span>
                          )}
                          {share.lastAccessedAt && (
                            <span>Last: {new Date(share.lastAccessedAt).toLocaleDateString()}</span>
                          )}
                        </div>

                        <div className="share-item-actions">
                          <button
                            className="share-item-btn share-item-btn-copy"
                            onClick={() => handleCopyLink(share.token)}
                          >
                            Copy Link
                          </button>
                          <button
                            className="share-item-btn share-item-btn-revoke"
                            onClick={() => handleRevoke(share.id)}
                            disabled={revoking === share.id}
                          >
                            {revoking === share.id ? 'Revoking...' : 'Revoke'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inactiveShares.length > 0 && (
                <div className="share-mgmt-section">
                  <h3 className="share-mgmt-section-title">Inactive Shares ({inactiveShares.length})</h3>
                  <div className="share-list">
                    {inactiveShares.map(share => (
                      <div key={share.id} className="share-item share-item-inactive">
                        <div className="share-item-header">
                          <span className={`share-permission ${share.permission}`}>
                            {ShareService.getPermissionLabel(share.permission)}
                          </span>
                          <span className="share-status-badge">
                            {!share.isActive ? 'Revoked' : 'Expired'}
                          </span>
                        </div>

                        <div className="share-item-stats">
                          <span>Created {new Date(share.createdAt).toLocaleDateString()}</span>
                          {share.accessCount > 0 && (
                            <span>{share.accessCount} access{share.accessCount !== 1 ? 'es' : ''}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="share-mgmt-footer">
          <button className="share-mgmt-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
