import Layout from './components/Layout/Layout'
import './App.css'

function App() {
  return (
    <Layout>
      <div className="editor-container">
        <div className="editor-header">
          <h1 className="editor-title">Welcome to NoteForge</h1>
          <div className="editor-meta">
            <span className="editor-date">Ready to start writing</span>
          </div>
        </div>

        <div className="editor-content">
          <div className="placeholder-editor">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="placeholder-icon">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
              <path d="M10 9H8" />
            </svg>
            <h2>Select a note or create a new one</h2>
            <p>Your notes will appear here once you create them.</p>
            <div className="keyboard-hints">
              <div className="hint">
                <kbd>Ctrl</kbd> + <kbd>B</kbd>
                <span>Toggle sidebar</span>
              </div>
              <div className="hint">
                <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>D</kbd>
                <span>Toggle dark mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default App
