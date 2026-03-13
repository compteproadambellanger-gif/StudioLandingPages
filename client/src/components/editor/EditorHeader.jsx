import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  RotateCw,
  Eye,
  Zap,
  Check,
  Loader2,
  PencilLine,
} from 'lucide-react'

import useEditorStore from '../../store/editorStore'
import useEditor from '../../hooks/useEditor'
import { publishProject } from '../../lib/api'

// ─── Viewport toggle data ─────────────────────────────────────────────────────

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
]

// ─── Inline editable project name ────────────────────────────────────────────

function ProjectNameEditor({ name, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(name)
  const inputRef = useRef(null)

  // Sync draft when name changes externally
  useEffect(() => {
    if (!editing) setDraft(name)
  }, [name, editing])

  const startEditing = useCallback(() => {
    setDraft(name)
    setEditing(true)
    // Focus on next tick after render
    setTimeout(() => inputRef.current?.select(), 0)
  }, [name])

  const commit = useCallback(() => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== name) onSave(trimmed)
    setEditing(false)
  }, [draft, name, onSave])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') commit()
      if (e.key === 'Escape') {
        setDraft(name)
        setEditing(false)
      }
    },
    [commit, name]
  )

  if (editing) {
    return (
      <input
        ref={inputRef}
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        className="bg-[#1A1A1A] border border-[#6366F1]/60 rounded-md px-2 py-1 text-sm font-medium text-white focus:outline-none focus:border-[#6366F1] w-48 transition-colors duration-150"
        maxLength={80}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={startEditing}
      className="group flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-[#1A1A1A] transition-colors duration-150"
      title="Click to rename project"
    >
      <span className="text-sm font-medium text-gray-200 truncate max-w-[180px] group-hover:text-white transition-colors duration-150">
        {name}
      </span>
      <PencilLine
        size={12}
        className="text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors duration-150"
      />
    </button>
  )
}

// ─── Save status indicator ────────────────────────────────────────────────────

function SaveStatus({ isSaving, isDirty, lastSaved }) {
  if (isSaving) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <Loader2 size={11} className="animate-spin text-[#6366F1]" />
        <span>Saving…</span>
      </div>
    )
  }

  if (!isDirty && lastSaved) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-gray-600">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
        <span>Saved</span>
      </div>
    )
  }

  if (isDirty) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-gray-600">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
        <span>Unsaved</span>
      </div>
    )
  }

  return null
}

// ─── EditorHeader ─────────────────────────────────────────────────────────────

/**
 * Top bar of the landing-page editor.
 */
export default function EditorHeader() {
  const navigate = useNavigate()

  // Store state
  const projectId = useEditorStore((s) => s.projectId)
  const projectName = useEditorStore((s) => s.projectName)
  const viewport = useEditorStore((s) => s.viewport)
  const isDirty = useEditorStore((s) => s.isDirty)
  const isSaving = useEditorStore((s) => s.isSaving)
  const lastSaved = useEditorStore((s) => s.lastSaved)
  const historyIndex = useEditorStore((s) => s.historyIndex)
  const history = useEditorStore((s) => s.history)

  // Store actions
  const setViewport = useEditorStore((s) => s.setViewport)
  const setProjectName = useEditorStore((s) => s.setProjectName)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  const { saveProject } = useEditor()

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < history.length - 1

  // Publish state
  const [publishing, setPublishing] = useState(false)
  const [publishDone, setPublishDone] = useState(false)

  const handlePublish = useCallback(async () => {
    if (!projectId || publishing) return
    setPublishing(true)
    setPublishDone(false)
    try {
      // Save first so published version is up-to-date
      await saveProject()
      await publishProject(projectId)
      setPublishDone(true)
      setTimeout(() => setPublishDone(false), 3000)
    } catch (err) {
      console.error('Publish failed:', err)
    } finally {
      setPublishing(false)
    }
  }, [projectId, publishing, saveProject])

  const handlePreview = useCallback(() => {
    if (!projectId) return
    window.open(`/preview/${projectId}`, '_blank', 'noopener,noreferrer')
  }, [projectId])

  const handleBack = useCallback(() => {
    navigate('/')
  }, [navigate])

  return (
    <header className="h-14 flex-shrink-0 flex items-center justify-between px-4 bg-[#0F0F0F] border-b border-[#2A2A2A] z-50">
      {/* ── Left ── */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {/* Back button */}
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1A] transition-all duration-150 flex-shrink-0"
          title="Back to dashboard"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Divider */}
        <span className="w-px h-5 bg-[#2A2A2A] flex-shrink-0" />

        {/* Project name */}
        <ProjectNameEditor name={projectName} onSave={setProjectName} />

        {/* Save status */}
        <SaveStatus isSaving={isSaving} isDirty={isDirty} lastSaved={lastSaved} />
      </div>

      {/* ── Center — viewport toggle ── */}
      <div className="flex items-center gap-1 bg-[#1A1A1A] rounded-xl p-1 border border-[#2A2A2A]">
        {VIEWPORTS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setViewport(id)}
            title={label}
            className={[
              'flex items-center justify-center w-8 h-7 rounded-lg transition-all duration-150',
              viewport === id
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/30'
                : 'text-gray-500 hover:text-gray-300 hover:bg-[#2A2A2A]',
            ].join(' ')}
          >
            <Icon size={15} />
          </button>
        ))}
      </div>

      {/* ── Right ── */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        {/* Undo */}
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={[
            'flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150',
            canUndo
              ? 'text-gray-400 hover:text-white hover:bg-[#1A1A1A]'
              : 'text-gray-700 cursor-not-allowed opacity-40',
          ].join(' ')}
        >
          <RotateCcw size={15} />
        </button>

        {/* Redo */}
        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          className={[
            'flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150',
            canRedo
              ? 'text-gray-400 hover:text-white hover:bg-[#1A1A1A]'
              : 'text-gray-700 cursor-not-allowed opacity-40',
          ].join(' ')}
        >
          <RotateCw size={15} />
        </button>

        {/* Divider */}
        <span className="w-px h-5 bg-[#2A2A2A] flex-shrink-0" />

        {/* Preview */}
        <button
          type="button"
          onClick={handlePreview}
          disabled={!projectId}
          title="Preview in new tab"
          className={[
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border',
            projectId
              ? 'text-gray-300 border-[#2A2A2A] hover:bg-[#1A1A1A] hover:text-white hover:border-[#3A3A3A]'
              : 'text-gray-700 border-[#1A1A1A] cursor-not-allowed opacity-40',
          ].join(' ')}
        >
          <Eye size={14} />
          Preview
        </button>

        {/* Publish */}
        <button
          type="button"
          onClick={handlePublish}
          disabled={!projectId || publishing}
          title="Publish project"
          className={[
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
            publishing || !projectId
              ? 'bg-[#4F51C4] text-white/70 cursor-not-allowed'
              : publishDone
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-[#6366F1] hover:bg-indigo-500 text-white shadow-md shadow-[#6366F1]/20',
          ].join(' ')}
        >
          {publishing ? (
            <Loader2 size={13} className="animate-spin" />
          ) : publishDone ? (
            <Check size={13} />
          ) : (
            <Zap size={13} />
          )}
          {publishing ? 'Publishing…' : publishDone ? 'Published!' : 'Publish'}
        </button>
      </div>
    </header>
  )
}
