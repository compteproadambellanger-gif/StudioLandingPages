import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'

import useEditor from '../hooks/useEditor'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts'
import EditorHeader from '../components/editor/EditorHeader'
import BlockLibrary from '../components/editor/BlockLibrary'
import Canvas from '../components/editor/Canvas'
import PropertiesPanel from '../components/editor/PropertiesPanel'

// ─── Auto-save interval (ms) ──────────────────────────────────────────────────
const AUTO_SAVE_INTERVAL = 30_000

// ─── New Project Name Modal ───────────────────────────────────────────────────

function NewProjectModal({ onConfirm, onCancel }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  // Close on Escape — only if not loading
  useEffect(() => {
    function handler(e) {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [loading, onCancel])

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault()
      const trimmed = name.trim()
      if (!trimmed) {
        setError('Project name is required.')
        return
      }
      setLoading(true)
      setError('')
      try {
        await onConfirm(trimmed)
      } catch (err) {
        setError(err.message || 'Failed to create project.')
        setLoading(false)
      }
    },
    [name, onConfirm]
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F0F0F]">
      {/* Soft background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(99,102,241,0.08), transparent 70%)',
        }}
      />

      {/* Panel */}
      <div className="relative bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl shadow-2xl shadow-black/60 w-full max-w-md p-8">
        {/* Logo mark */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-[#6366F1] flex items-center justify-center shadow-lg shadow-[#6366F1]/30">
            <span className="text-white text-sm font-bold leading-none">S</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Studio</h1>
            <p className="text-[10px] text-gray-600 leading-tight">Landing Pages</p>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-white mb-1">Name your project</h2>
        <p className="text-sm text-gray-500 mb-6">
          Give your new landing page a name to get started.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-400">Project Name</label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Product Launch Page"
              maxLength={80}
              className={[
                'w-full bg-[#0F0F0F] border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none transition-colors duration-150',
                error
                  ? 'border-red-500/60 focus:border-red-500'
                  : 'border-[#2A2A2A] focus:border-[#6366F1]',
              ].join(' ')}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#2A2A2A] text-sm font-medium text-gray-300 hover:bg-[#242424] hover:text-white transition-colors duration-150 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#6366F1]/20"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              {loading ? 'Creating…' : 'Create & Edit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Loading Screen ───────────────────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0F0F0F] flex items-center justify-center z-40">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#6366F1] flex items-center justify-center shadow-xl shadow-[#6366F1]/30">
          <span className="text-white text-base font-bold leading-none">S</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="w-4 h-4 border-2 border-gray-700 border-t-[#6366F1] rounded-full animate-spin" />
          Loading project…
        </div>
      </div>
    </div>
  )
}

// ─── Error Screen ─────────────────────────────────────────────────────────────

function ErrorScreen({ message, onBack }) {
  return (
    <div className="fixed inset-0 bg-[#0F0F0F] flex items-center justify-center z-40 p-8">
      <div className="text-center max-w-sm">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <span className="text-red-400 text-xl">!</span>
        </div>
        <h2 className="text-lg font-semibold text-white mb-2">Failed to Load Project</h2>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">{message}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] text-sm font-medium text-gray-300 hover:bg-[#242424] hover:text-white transition-colors duration-150"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}

// ─── Editor Page ──────────────────────────────────────────────────────────────

/**
 * Main editor page. Supports two routes:
 *   /editor/new           → shows name modal, then creates project
 *   /editor/:projectId    → loads existing project
 *
 * Layout:
 *   Fixed full-viewport container
 *   ├── EditorHeader (fixed top, full-width, z-50, h-14)
 *   ├── Left: BlockLibrary (fixed left, below header, w-64)
 *   ├── Center: Canvas (fills remaining space, overflow-y-auto)
 *   └── Right: PropertiesPanel (fixed right, below header, w-72)
 */
export default function Editor() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const isNew = !projectId // route /editor/new has no projectId param

  const {
    isDirty,
    saveProject,
    loadProject,
    createNewProject,
  } = useEditor()

  // Register keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+S, etc.)
  useKeyboardShortcuts({ saveProject })

  // UI state
  const [appLoading, setAppLoading] = useState(!isNew)   // true while fetching existing project
  const [loadError, setLoadError] = useState('')
  const [showNameModal, setShowNameModal] = useState(isNew)

  // Auto-save timer ref
  const autoSaveTimer = useRef(null)

  // ── Load existing project ─────────────────────────────────────────────────
  useEffect(() => {
    if (isNew) return // handled by name modal
    if (!projectId) return

    let cancelled = false
    setAppLoading(true)
    setLoadError('')

    loadProject(projectId)
      .then(() => {
        if (!cancelled) setAppLoading(false)
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load the project.')
          setAppLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId, isNew, loadProject])

  // ── Auto-save setup ───────────────────────────────────────────────────────
  useEffect(() => {
    // Only auto-save when we have a real project (not in "new" name modal)
    if (isNew || appLoading || loadError) return

    autoSaveTimer.current = setInterval(() => {
      if (isDirty) {
        saveProject().catch((err) => {
          console.warn('Auto-save failed:', err)
        })
      }
    }, AUTO_SAVE_INTERVAL)

    return () => {
      clearInterval(autoSaveTimer.current)
    }
  }, [isNew, appLoading, loadError, isDirty, saveProject])

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleNameModalConfirm = useCallback(
    async (name) => {
      // createNewProject creates the project and navigates to /editor/:id
      await createNewProject(name)
      // Modal will unmount naturally because navigation replaces the route
    },
    [createNewProject]
  )

  const handleNameModalCancel = useCallback(() => {
    navigate('/')
  }, [navigate])

  const handleErrorBack = useCallback(() => {
    navigate('/')
  }, [navigate])

  // ── Render ────────────────────────────────────────────────────────────────

  // Show name modal for /editor/new route
  if (showNameModal && isNew) {
    return (
      <NewProjectModal
        onConfirm={handleNameModalConfirm}
        onCancel={handleNameModalCancel}
      />
    )
  }

  // Show loading screen while fetching project
  if (appLoading) {
    return <LoadingScreen />
  }

  // Show error if project failed to load
  if (loadError) {
    return <ErrorScreen message={loadError} onBack={handleErrorBack} />
  }

  // ── Full editor layout ────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden bg-[#0F0F0F]"
      style={{ width: '100vw', height: '100vh' }}
    >
      {/* ── Top header — full width, fixed, z-50 ── */}
      <div className="fixed top-0 left-0 right-0 z-50 h-14 flex-shrink-0">
        <EditorHeader />
      </div>

      {/* ── Below-header layout row ── */}
      <div className="flex flex-1 overflow-hidden" style={{ marginTop: '56px' }}>
        {/* ── Left: Block Library ── */}
        <div className="fixed left-0 bottom-0 w-64 flex-shrink-0 overflow-hidden" style={{ top: '56px' }}>
          <BlockLibrary />
        </div>

        {/* ── Center: Canvas ── */}
        <div
          className="flex-1 overflow-hidden"
          style={{ marginLeft: '256px', marginRight: '288px' }}
        >
          <Canvas />
        </div>

        {/* ── Right: Properties Panel ── */}
        <div className="fixed right-0 bottom-0 w-72 flex-shrink-0 overflow-hidden" style={{ top: '56px' }}>
          <PropertiesPanel />
        </div>
      </div>
    </div>
  )
}
