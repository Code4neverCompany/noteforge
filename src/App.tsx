import { useState, useEffect } from 'react'
import Layout from './components/Layout/Layout'
import NoteEditor from './components/Editor/NoteEditor'
import { CachedStorageService } from './services/CachedStorageService'
import { CloudSyncService } from './services/CloudSyncService'
import { ProductionMonitoringService } from './services/ProductionMonitoringService'
import type { Note } from './types'
import './App.css'

function App() {
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null)
  const [noteListVersion, setNoteListVersion] = useState(0)

  useEffect(() => {
    // Initialize production monitoring
    ProductionMonitoringService.initialize()

    // Initialize cloud sync on app start
    if (CloudSyncService.isSyncEnabled()) {
      CloudSyncService.startAutoSync()
    }

    // Cleanup on unmount
    return () => {
      CloudSyncService.stopAutoSync()
      ProductionMonitoringService.destroy()
    }
  }, [])

  const handleCreateNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: '',
      content: '',
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      linkedNotes: [],
      backlinks: [],
    }

    CachedStorageService.addNote(newNote)
    setCurrentNoteId(newNote.id)
    setNoteListVersion(v => v + 1)
  }

  const handleSelectNote = (noteId: string) => {
    setCurrentNoteId(noteId)
  }

  const handleNoteChange = () => {
    setNoteListVersion(v => v + 1)
  }

  const handleNoteDelete = () => {
    setCurrentNoteId(null)
    setNoteListVersion(v => v + 1)
  }

  return (
    <Layout
      onCreateNote={handleCreateNote}
      onSelectNote={handleSelectNote}
      currentNoteId={currentNoteId}
      noteListVersion={noteListVersion}
    >
      <NoteEditor
        noteId={currentNoteId}
        onNoteChange={handleNoteChange}
        onNoteDelete={handleNoteDelete}
        onNavigateToNote={handleSelectNote}
      />
    </Layout>
  )
}

export default App
