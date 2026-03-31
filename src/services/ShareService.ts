import type { Share, CreateShareOptions, ShareLinkInfo, SharePermission } from '../types'

const STORAGE_KEY = 'noteforge-shares'
const SESSION_KEY = 'noteforge-session-id'

export class ShareService {
  private static getSessionId(): string {
    let sessionId = sessionStorage.getItem(SESSION_KEY)
    if (!sessionId) {
      sessionId = crypto.randomUUID()
      sessionStorage.setItem(SESSION_KEY, sessionId)
    }
    return sessionId
  }

  private static generateToken(): string {
    return crypto.randomUUID().replace(/-/g, '')
  }

  static getAllShares(): Share[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (!data) return []
      return JSON.parse(data) as Share[]
    } catch (error) {
      console.error('Failed to load shares from localStorage:', error)
      return []
    }
  }

  private static saveShares(shares: Share[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shares))
    } catch (error) {
      console.error('Failed to save shares to localStorage:', error)
      throw new Error('Failed to save shares. Storage might be full.')
    }
  }

  static createShare(options: CreateShareOptions): ShareLinkInfo {
    const shares = this.getAllShares()

    const expiresAt = options.expiryDays
      ? Date.now() + options.expiryDays * 24 * 60 * 60 * 1000
      : null

    const share: Share = {
      id: crypto.randomUUID(),
      noteId: options.noteId,
      token: this.generateToken(),
      permission: options.permission,
      createdAt: Date.now(),
      expiresAt,
      createdBy: this.getSessionId(),
      lastAccessedAt: null,
      accessCount: 0,
      isActive: true,
    }

    shares.push(share)
    this.saveShares(shares)

    const url = `${window.location.origin}/share/${share.token}`

    return {
      url,
      token: share.token,
      permission: share.permission,
      expiresAt: share.expiresAt,
    }
  }

  static getSharesByNoteId(noteId: string): Share[] {
    const shares = this.getAllShares()
    return shares
      .filter(share => share.noteId === noteId)
      .sort((a, b) => b.createdAt - a.createdAt)
  }

  static getActiveSharesByNoteId(noteId: string): Share[] {
    const shares = this.getSharesByNoteId(noteId)
    const now = Date.now()

    return shares.filter(share => {
      if (!share.isActive) return false
      if (share.expiresAt && share.expiresAt < now) return false
      return true
    })
  }

  static getShareByToken(token: string): Share | null {
    const shares = this.getAllShares()
    return shares.find(share => share.token === token) || null
  }

  static validateShare(token: string): { valid: boolean; share?: Share; reason?: string } {
    const share = this.getShareByToken(token)

    if (!share) {
      return { valid: false, reason: 'Share not found' }
    }

    if (!share.isActive) {
      return { valid: false, reason: 'Share has been revoked' }
    }

    if (share.expiresAt && share.expiresAt < Date.now()) {
      return { valid: false, reason: 'Share has expired' }
    }

    return { valid: true, share }
  }

  static recordAccess(token: string): void {
    const shares = this.getAllShares()
    const share = shares.find(s => s.token === token)

    if (share) {
      share.lastAccessedAt = Date.now()
      share.accessCount++
      this.saveShares(shares)
    }
  }

  static revokeShare(shareId: string): void {
    const shares = this.getAllShares()
    const share = shares.find(s => s.id === shareId)

    if (share) {
      share.isActive = false
      this.saveShares(shares)
    }
  }

  static deleteShare(shareId: string): void {
    const shares = this.getAllShares()
    const filtered = shares.filter(s => s.id !== shareId)
    this.saveShares(filtered)
  }

  static getShareCount(noteId: string): number {
    return this.getActiveSharesByNoteId(noteId).length
  }

  static formatExpiryDate(expiresAt: number | null): string {
    if (!expiresAt) return 'Never'

    const date = new Date(expiresAt)
    const now = Date.now()

    if (expiresAt < now) return 'Expired'

    const diffMs = expiresAt - now
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return 'Expires in 1 day'
    if (diffDays < 7) return `Expires in ${diffDays} days`

    return `Expires ${date.toLocaleDateString()}`
  }

  static getPermissionLabel(permission: SharePermission): string {
    return permission === 'view' ? 'View only' : 'Can edit'
  }
}
