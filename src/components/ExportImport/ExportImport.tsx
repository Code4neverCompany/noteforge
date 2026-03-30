import { useState, useRef } from 'react'
import { ExportImportService } from '../../services/ExportImportService'
import './ExportImport.css'

interface ExportImportProps {
  onImportComplete?: (imported: number, skipped: number) => void
}

export default function ExportImport({ onImportComplete }: ExportImportProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [importStrategy, setImportStrategy] = useState<'merge' | 'skip'>('skip')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportJSON = () => {
    try {
      ExportImportService.exportAllAsJSON()
      setImportMessage('Notes exported successfully!')
      setTimeout(() => setImportMessage(null), 3000)
    } catch (error) {
      setImportMessage(
        error instanceof Error ? error.message : 'Failed to export notes'
      )
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImporting(true)
    setImportMessage(null)

    try {
      const results = await ExportImportService.importFromJSON(file, importStrategy)

      if (results.errors.length > 0) {
        setImportMessage(
          `Import completed with errors: ${results.errors.join(', ')}`
        )
      } else {
        setImportMessage(
          `Successfully imported ${results.imported} notes${
            results.skipped > 0 ? `, skipped ${results.skipped} duplicates` : ''
          }`
        )
      }

      if (onImportComplete) {
        onImportComplete(results.imported, results.skipped)
      }

      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      setTimeout(() => setImportMessage(null), 5000)
    } catch (error) {
      setImportMessage(
        error instanceof Error ? error.message : 'Failed to import notes'
      )
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="export-import">
      <button
        className="export-import-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Export/Import notes"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="export-import-overlay" onClick={() => setIsOpen(false)} />
          <div className="export-import-menu">
            <div className="export-import-header">
              <h3>Export / Import</h3>
              <button
                className="close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="export-import-content">
              {importMessage && (
                <div className={`import-message ${importMessage.includes('error') || importMessage.includes('Failed') ? 'error' : 'success'}`}>
                  {importMessage}
                </div>
              )}

              <div className="export-section">
                <h4>Export</h4>
                <button className="btn btn-secondary" onClick={handleExportJSON}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Export All as JSON
                </button>
                <p className="help-text">Download all notes as a JSON file</p>
              </div>

              <div className="import-section">
                <h4>Import</h4>

                <div className="strategy-selector">
                  <label>Duplicate handling:</label>
                  <div className="radio-group">
                    <label>
                      <input
                        type="radio"
                        name="strategy"
                        value="skip"
                        checked={importStrategy === 'skip'}
                        onChange={() => setImportStrategy('skip')}
                      />
                      Skip duplicates
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="strategy"
                        value="merge"
                        checked={importStrategy === 'merge'}
                        onChange={() => setImportStrategy('merge')}
                      />
                      Merge/Update
                    </label>
                  </div>
                </div>

                <button
                  className="btn btn-secondary"
                  onClick={handleImportClick}
                  disabled={importing}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  {importing ? 'Importing...' : 'Import from JSON'}
                </button>
                <p className="help-text">Upload a JSON file to restore notes</p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
