import { useState, useEffect, useRef, useCallback } from 'react'
import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import PerformanceDashboard from '../Performance/PerformanceDashboard'
import ShortcutsModal from './ShortcutsModal'
import './Layout.css'

interface LayoutProps {
  children: ReactNode
  onCreateNote?: () => void
  onSelectNote?: (noteId: string) => void
  currentNoteId?: string | null
  noteListVersion?: number
}

export default function Layout({ children, onCreateNote, onSelectNote, currentNoteId, noteListVersion }: LayoutProps) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('noteforge-theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('noteforge-sidebar-open')
    if (saved) return saved === 'true'
    return window.innerWidth >= 768
  })

  const [showPerformance, setShowPerformance] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showSaveToast, setShowSaveToast] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const clearSearchRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.add('light')
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('noteforge-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('noteforge-sidebar-open', String(sidebarOpen))
  }, [sidebarOpen])

  useEffect(() => {
    if (showSaveToast) {
      const timer = setTimeout(() => setShowSaveToast(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [showSaveToast])

  const registerSearchInput = useCallback((input: HTMLInputElement | null) => {
    searchInputRef.current = input
  }, [])

  const registerClearSearch = useCallback((clearFn: () => void) => {
    clearSearchRef.current = clearFn
  }, [])

  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      // Ignore shortcuts when typing in input/textarea
      const target = e.target as HTMLElement
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      // Ctrl/Cmd + N: New note
      if ((e.ctrlKey || e.metaKey) && e.key === 'n' && !isInput) {
        e.preventDefault()
        onCreateNote?.()
      }

      // Ctrl/Cmd + S: Save confirmation (show toast)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        setShowSaveToast(true)
      }

      // Ctrl/Cmd + F: Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        searchInputRef.current?.focus()
        if (!sidebarOpen) {
          setSidebarOpen(true)
        }
      }

      // Ctrl/Cmd + B: Toggle dark mode
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === 'b') {
        e.preventDefault()
        setDarkMode(prev => !prev)
      }

      // Ctrl/Cmd + Shift + B: Toggle sidebar
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'B') {
        e.preventDefault()
        setSidebarOpen(prev => !prev)
      }

      // Escape: Clear search
      if (e.key === 'Escape' && !showShortcuts) {
        clearSearchRef.current?.()
      }

      // ?: Show shortcuts help
      if (e.key === '?' && !isInput) {
        e.preventDefault()
        setShowShortcuts(true)
      }

      // Ctrl/Cmd + Shift + P: Performance dashboard
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        setShowPerformance(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [onCreateNote, sidebarOpen, showShortcuts])

  return (
    <div className="layout">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onCreateNote={onCreateNote}
        onSelectNote={onSelectNote}
        currentNoteId={currentNoteId}
        noteListVersion={noteListVersion}
        onShowPerformance={() => setShowPerformance(true)}
        onShowShortcuts={() => setShowShortcuts(true)}
        registerSearchInput={registerSearchInput}
        registerClearSearch={registerClearSearch}
      />

      <main className={`main-content ${!sidebarOpen ? 'sidebar-closed' : ''}`}>
        <button
          className="sidebar-toggle md:hidden"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        {children}
      </main>

      {sidebarOpen && (
        <div
          className="sidebar-overlay md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {showPerformance && (
        <PerformanceDashboard onClose={() => setShowPerformance(false)} />
      )}

      {showShortcuts && (
        <ShortcutsModal onClose={() => setShowShortcuts(false)} />
      )}

      {showSaveToast && (
        <div className="save-toast">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          Note auto-saved
        </div>
      )}
    </div>
  )
}
