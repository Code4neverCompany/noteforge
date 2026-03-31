export type Theme =
  | 'light'
  | 'dark'
  | 'ocean'
  | 'ocean-dark'
  | 'forest'
  | 'forest-dark'
  | 'sunset'
  | 'sunset-dark'
  | 'midnight'

export type FontSize = 'small' | 'medium' | 'large' | 'xlarge'

export type SidebarWidth = 'compact' | 'normal' | 'wide'

export interface UserSettings {
  theme: Theme
  fontSize: FontSize
  sidebarWidth: SidebarWidth
  sidebarOpen: boolean
}

const STORAGE_KEY = 'noteforge-settings'

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  fontSize: 'large',
  sidebarWidth: 'normal',
  sidebarOpen: true,
}

export class SettingsService {
  private static settings: UserSettings | null = null

  /**
   * Load settings from localStorage or return defaults
   */
  static getSettings(): UserSettings {
    if (this.settings) {
      return this.settings
    }

    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        this.settings = JSON.parse(stored)
        return this.settings!
      } catch (e) {
        console.warn('Failed to parse stored settings:', e)
      }
    }

    // Check legacy theme storage
    const legacyTheme = localStorage.getItem('noteforge-theme')
    const legacySidebar = localStorage.getItem('noteforge-sidebar-open')

    this.settings = {
      ...DEFAULT_SETTINGS,
      theme: (legacyTheme as Theme) || this.getDefaultTheme(),
      sidebarOpen: legacySidebar ? legacySidebar === 'true' : window.innerWidth >= 768,
    }

    this.saveSettings(this.settings)
    return this.settings
  }

  /**
   * Get default theme based on system preference
   */
  private static getDefaultTheme(): Theme {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  /**
   * Save settings to localStorage
   */
  static saveSettings(settings: Partial<UserSettings>): void {
    this.settings = {
      ...this.getSettings(),
      ...settings,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings))

    // Remove legacy storage keys
    localStorage.removeItem('noteforge-theme')
    localStorage.removeItem('noteforge-sidebar-open')
  }

  /**
   * Update theme and apply to document
   */
  static setTheme(theme: Theme): void {
    this.saveSettings({ theme })
    this.applyTheme(theme)
  }

  /**
   * Apply theme class to document element
   */
  static applyTheme(theme: Theme): void {
    const allThemes: Theme[] = [
      'light',
      'dark',
      'ocean',
      'ocean-dark',
      'forest',
      'forest-dark',
      'sunset',
      'sunset-dark',
      'midnight',
    ]

    allThemes.forEach(t => {
      document.documentElement.classList.remove(t)
    })

    document.documentElement.classList.add(theme)
  }

  /**
   * Update font size and apply to document
   */
  static setFontSize(fontSize: FontSize): void {
    this.saveSettings({ fontSize })
    this.applyFontSize(fontSize)
  }

  /**
   * Apply font size class to document element
   */
  static applyFontSize(fontSize: FontSize): void {
    const allSizes: FontSize[] = ['small', 'medium', 'large', 'xlarge']

    allSizes.forEach(size => {
      document.documentElement.classList.remove(`font-${size}`)
    })

    document.documentElement.classList.add(`font-${fontSize}`)
  }

  /**
   * Update sidebar width
   */
  static setSidebarWidth(width: SidebarWidth): void {
    this.saveSettings({ sidebarWidth: width })
  }

  /**
   * Update sidebar open state
   */
  static setSidebarOpen(open: boolean): void {
    this.saveSettings({ sidebarOpen: open })
  }

  /**
   * Get sidebar width in pixels
   */
  static getSidebarWidthPx(width: SidebarWidth): number {
    switch (width) {
      case 'compact':
        return 240
      case 'normal':
        return 320
      case 'wide':
        return 400
      default:
        return 320
    }
  }

  /**
   * Initialize settings and apply to document
   */
  static initialize(): UserSettings {
    const settings = this.getSettings()
    this.applyTheme(settings.theme)
    this.applyFontSize(settings.fontSize)
    return settings
  }

  /**
   * Reset to default settings
   */
  static reset(): UserSettings {
    this.settings = { ...DEFAULT_SETTINGS }
    localStorage.removeItem(STORAGE_KEY)
    this.applyTheme(this.settings.theme)
    this.applyFontSize(this.settings.fontSize)
    return this.settings
  }

  /**
   * Get theme display name
   */
  static getThemeDisplayName(theme: Theme): string {
    const names: Record<Theme, string> = {
      'light': 'Light',
      'dark': 'Dark',
      'ocean': 'Ocean',
      'ocean-dark': 'Ocean Dark',
      'forest': 'Forest',
      'forest-dark': 'Forest Dark',
      'sunset': 'Sunset',
      'sunset-dark': 'Sunset Dark',
      'midnight': 'Midnight',
    }
    return names[theme]
  }

  /**
   * Get all available themes
   */
  static getAllThemes(): Theme[] {
    return [
      'light',
      'dark',
      'ocean',
      'ocean-dark',
      'forest',
      'forest-dark',
      'sunset',
      'sunset-dark',
      'midnight',
    ]
  }

  /**
   * Get theme category (for grouping)
   */
  static getThemeCategory(theme: Theme): string {
    if (theme.includes('ocean')) return 'Ocean'
    if (theme.includes('forest')) return 'Forest'
    if (theme.includes('sunset')) return 'Sunset'
    if (theme === 'midnight') return 'Midnight'
    return 'Classic'
  }
}
