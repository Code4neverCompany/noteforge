import { useState, useCallback, useRef } from 'react'

export interface EditorState {
  title: string
  content: string
}

interface UseUndoRedoReturn {
  currentState: EditorState
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
  pushState: (state: EditorState) => void
  resetHistory: (initialState: EditorState) => void
}

export function useUndoRedo(initialState: EditorState): UseUndoRedoReturn {
  const [history, setHistory] = useState<EditorState[]>([initialState])
  const [currentIndex, setCurrentIndex] = useState(0)
  const lastPushedState = useRef<EditorState>(initialState)

  const currentState = history[currentIndex]
  const canUndo = currentIndex > 0
  const canRedo = currentIndex < history.length - 1

  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex(prev => prev - 1)
    }
  }, [canUndo])

  const redo = useCallback(() => {
    if (canRedo) {
      setCurrentIndex(prev => prev + 1)
    }
  }, [canRedo])

  const pushState = useCallback((state: EditorState) => {
    // Avoid duplicate consecutive states
    if (
      lastPushedState.current.title === state.title &&
      lastPushedState.current.content === state.content
    ) {
      return
    }

    lastPushedState.current = state

    setHistory(prev => {
      // Remove any future states if we're not at the end
      const newHistory = prev.slice(0, currentIndex + 1)
      // Add new state
      newHistory.push(state)
      // Limit history to 50 states to prevent memory issues
      if (newHistory.length > 50) {
        return newHistory.slice(-50)
      }
      return newHistory
    })

    setCurrentIndex(prev => {
      const newHistory = history.slice(0, prev + 1)
      newHistory.push(state)
      return Math.min(newHistory.length - 1, 49)
    })
  }, [currentIndex, history])

  const resetHistory = useCallback((initialState: EditorState) => {
    setHistory([initialState])
    setCurrentIndex(0)
    lastPushedState.current = initialState
  }, [])

  return {
    currentState,
    canUndo,
    canRedo,
    undo,
    redo,
    pushState,
    resetHistory,
  }
}
