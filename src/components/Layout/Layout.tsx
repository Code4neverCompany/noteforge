import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import PerformanceDashboard from '../Performance/PerformanceDashboard'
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
    const handleKeyboard = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault()
        setSidebarOpen(prev => !prev)
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'd') {
        e.preventDefault()
        setDarkMode(prev => !prev)
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'p') {
        e.preventDefault()
        setShowPerformance(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [])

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
    </div>
  )
}
