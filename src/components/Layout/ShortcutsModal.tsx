import { useEffect } from 'react'
import './ShortcutsModal.css'

interface ShortcutsModalProps {
  onClose: () => void
}

export default function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
  const modKey = isMac ? '⌘' : 'Ctrl'

  const shortcuts = [
    { keys: `${modKey} + N`, action: 'Create new note' },
    { keys: `${modKey} + S`, action: 'Save note (confirmation)' },
    { keys: `${modKey} + F`, action: 'Focus search' },
    { keys: `${modKey} + B`, action: 'Toggle dark mode' },
    { keys: `${modKey} + Shift + B`, action: 'Toggle sidebar' },
    { keys: `${modKey} + Z`, action: 'Undo edit' },
    { keys: `${modKey} + Y`, action: 'Redo edit' },
    { keys: 'Escape', action: 'Clear search / Close dialogs' },
    { keys: '?', action: 'Show this help' },
  ]

  return (
    <div className="shortcuts-modal-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="shortcuts-modal-header">
          <h2>Keyboard Shortcuts</h2>
          <button
            className="shortcuts-modal-close"
            onClick={onClose}
            aria-label="Close shortcuts help"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="shortcuts-modal-content">
          <table className="shortcuts-table">
            <thead>
              <tr>
                <th>Shortcut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shortcuts.map((shortcut, index) => (
                <tr key={index}>
                  <td>
                    <kbd className="shortcut-key">{shortcut.keys}</kbd>
                  </td>
                  <td>{shortcut.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="shortcuts-modal-footer">
          <p className="shortcuts-modal-note">
            All shortcuts follow platform conventions. Press <kbd>Escape</kbd> to close this dialog.
          </p>
        </div>
      </div>
    </div>
  )
}
