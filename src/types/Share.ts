export type SharePermission = 'view' | 'edit'

export interface Share {
  id: string
  noteId: string
  token: string // Unique token for the share link
  permission: SharePermission
  createdAt: number
  expiresAt: number | null // null = no expiry
  createdBy: string // User/session identifier
  lastAccessedAt: number | null
  accessCount: number
  isActive: boolean // Can be revoked
}

export interface ShareHistory {
  noteId: string
  shares: Share[]
}

export interface CreateShareOptions {
  noteId: string
  permission: SharePermission
  expiryDays: number | null // null = no expiry
}

export interface ShareLinkInfo {
  url: string
  token: string
  permission: SharePermission
  expiresAt: number | null
}
