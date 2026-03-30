import { useState, useEffect } from 'react'
import { SettingsService, type Theme, type FontSize, type SidebarWidth } from '../../services/SettingsService'
import { CloudSyncPanel } from '../CloudSync/CloudSyncPanel'
import './SettingsModal.css'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  onSettingsChange?: () => void
}

export default function SettingsModal({ isOpen, onClose, onSettingsChange }: SettingsModalProps) {
  const [settings, setSettings] = useState(SettingsService.getSettings())

  useEffect(() => {
    if (isOpen) {
      setSettings(SettingsService.getSettings())
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleThemeChange = (theme: Theme) => {
    SettingsService.setTheme(theme)
    setSettings(SettingsService.getSettings())
    onSettingsChange?.()
  }

  const handleFontSizeChange = (fontSize: FontSize) => {
    SettingsService.setFontSize(fontSize)
    setSettings(SettingsService.getSettings())
    onSettingsChange?.()
  }

  const handleSidebarWidthChange = (width: SidebarWidth) => {
    SettingsService.setSidebarWidth(width)
    setSettings(SettingsService.getSettings())
    onSettingsChange?.()
  }

  const handleReset = () => {
    SettingsService.reset()
    setSettings(SettingsService.getSettings())
    onSettingsChange?.()
  }

  const themes = SettingsService.getAllThemes()
  const themesByCategory = themes.reduce((acc, theme) => {
    const category = SettingsService.getThemeCategory(theme)
    if (!acc[category]) acc[category] = []
    acc[category].push(theme)
    return acc
  }, {} as Record<string, Theme[]>)

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={e => e.stopPropagation()}>
        <div className="settings-header">
          <h2>Settings & Customization</h2>
          <button className="close-button" onClick={onClose} aria-label="Close settings">
            ✕
          </button>
        </div>

        <div className="settings-content">
          {/* Theme Selection */}
          <section className="settings-section">
            <h3>Theme</h3>
            <p className="settings-description">Choose your color scheme</p>

            {Object.entries(themesByCategory).map(([category, categoryThemes]) => (
              <div key={category} className="theme-category">
                <h4 className="theme-category-title">{category}</h4>
                <div className="theme-grid">
                  {categoryThemes.map(theme => (
                    <button
                      key={theme}
                      className={`theme-option ${settings.theme === theme ? 'active' : ''}`}
                      onClick={() => handleThemeChange(theme)}
                      aria-label={`Select ${SettingsService.getThemeDisplayName(theme)} theme`}
                    >
                      <div className={`theme-preview ${theme}`}>
                        <div className="theme-preview-bg">
                          <div className="theme-preview-text" />
                          <div className="theme-preview-accent" />
                        </div>
                      </div>
                      <span className="theme-name">{SettingsService.getThemeDisplayName(theme)}</span>
                      {settings.theme === theme && <span className="theme-check">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* Font Size */}
          <section className="settings-section">
            <h3>Font Size</h3>
            <p className="settings-description">Adjust text size for comfortable reading</p>
            <div className="font-size-options">
              {(['small', 'medium', 'large', 'xlarge'] as FontSize[]).map(size => (
                <button
                  key={size}
                  className={`font-size-option ${settings.fontSize === size ? 'active' : ''}`}
                  onClick={() => handleFontSizeChange(size)}
                  aria-label={`Set font size to ${size}`}
                >
                  <div className={`font-size-preview font-${size}`}>Aa</div>
                  <span className="font-size-label">
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Sidebar Width */}
          <section className="settings-section">
            <h3>Sidebar Width</h3>
            <p className="settings-description">Choose sidebar width for your workflow</p>
            <div className="sidebar-width-options">
              {(['compact', 'normal', 'wide'] as SidebarWidth[]).map(width => (
                <button
                  key={width}
                  className={`sidebar-width-option ${settings.sidebarWidth === width ? 'active' : ''}`}
                  onClick={() => handleSidebarWidthChange(width)}
                  aria-label={`Set sidebar width to ${width}`}
                >
                  <div className="sidebar-width-preview">
                    <div className={`sidebar-width-bar ${width}`} />
                    <div className="sidebar-width-content" />
                  </div>
                  <span className="sidebar-width-label">
                    {width.charAt(0).toUpperCase() + width.slice(1)}
                  </span>
                  <span className="sidebar-width-pixels">
                    {SettingsService.getSidebarWidthPx(width)}px
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Cloud Sync & Backup */}
          <section className="settings-section">
            <h3>Cloud Sync & Backup</h3>
            <p className="settings-description">Manage automatic sync and backup versions</p>
            <CloudSyncPanel />
          </section>

          {/* Reset Button */}
          <section className="settings-section">
            <button className="reset-button" onClick={handleReset}>
              Reset to Defaults
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
