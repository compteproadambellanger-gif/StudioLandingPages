import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Globe,
  BarChart3,
  Folder,
  ExternalLink,
  Trash2,
  Edit3,
  MoreHorizontal,
  Clock,
} from 'lucide-react'
import { getProjects, createProject, deleteProject } from '../lib/api'

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Returns a human-readable relative time string (e.g. "2 days ago").
 * @param {string|Date} date
 */
function timeAgo(date) {
  const now = Date.now()
  const then = new Date(date).getTime()
  const diff = Math.max(0, now - then)

  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} ago`
  const years = Math.floor(months / 12)
  return `${years} year${years !== 1 ? 's' : ''} ago`
}

// Block-type icon labels shown on preview thumbnails
const BLOCK_ICONS = ['H', 'F', 'T', 'C', '⚡']

// Deterministic gradient per project id
const GRADIENT_PAIRS = [
  ['#6366F1', '#8B5CF6'],
  ['#EC4899', '#F97316'],
  ['#0EA5E9', '#6366F1'],
  ['#10B981', '#0EA5E9'],
  ['#F59E0B', '#EF4444'],
  ['#8B5CF6', '#EC4899'],
]

function gradientForId(id) {
  const idx = (parseInt(String(id).replace(/\D/g, '').slice(-4) || '0', 10)) % GRADIENT_PAIRS.length
  return GRADIENT_PAIRS[idx]
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden animate-pulse">
      <div className="h-40 bg-[#242424]" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-[#2A2A2A] rounded w-3/4" />
        <div className="h-3 bg-[#242424] rounded w-1/3" />
        <div className="h-3 bg-[#242424] rounded w-1/2" />
      </div>
    </div>
  )
}

// ─── Stats Row ────────────────────────────────────────────────────────────────

function StatsRow({ projects }) {
  const total = projects.length
  const published = projects.filter((p) => p.status === 'published').length
  const totalVisits = projects.reduce((sum, p) => sum + (Number(p.visit_count) || 0), 0)

  const stats = [
    { icon: Folder, label: 'Total Projects', value: total, color: '#6366F1' },
    { icon: Globe, label: 'Published', value: published, color: '#10B981' },
    { icon: BarChart3, label: 'Total Visits', value: totalVisits.toLocaleString(), color: '#F59E0B' },
  ]

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {stats.map(({ icon: Icon, label, value, color }) => (
        <div
          key={label}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-5 py-4 flex items-center gap-4"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${color}18` }}
          >
            <Icon size={18} style={{ color }} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white leading-tight">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Preview Thumbnail ────────────────────────────────────────────────────────

function PreviewThumbnail({ project }) {
  const [from, to] = gradientForId(project.id)

  // Parse blocks to show block type icons
  let blocks = []
  try {
    blocks = typeof project.blocks === 'string' ? JSON.parse(project.blocks) : (project.blocks ?? [])
  } catch {
    blocks = []
  }

  const typeInitials = {
    hero: 'H',
    features: 'F',
    testimonials: 'T',
    cta: 'C',
    footer: '↓',
  }

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-3 relative"
      style={{ background: `linear-gradient(135deg, ${from}22, ${to}18)` }}
    >
      {/* Gradient glow blob */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(ellipse at 50% 40%, ${from}60, transparent 70%)`,
        }}
      />

      {/* Block type icons row */}
      {blocks.length > 0 ? (
        <div className="relative flex flex-wrap items-center justify-center gap-1.5 px-4">
          {blocks.slice(0, 5).map((block, i) => (
            <span
              key={block.id ?? i}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white/80 border border-white/10"
              style={{ backgroundColor: `${from}55` }}
            >
              {typeInitials[block.type] ?? '?'}
            </span>
          ))}
          {blocks.length > 5 && (
            <span className="text-xs text-white/40">+{blocks.length - 5}</span>
          )}
        </div>
      ) : (
        <div className="relative flex items-center gap-2">
          {BLOCK_ICONS.slice(0, 3).map((ic, i) => (
            <span
              key={i}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white/30 border border-white/10"
              style={{ backgroundColor: `${from}25` }}
            >
              {ic}
            </span>
          ))}
        </div>
      )}

      {/* Block count label */}
      <p className="relative text-xs text-white/30 select-none">
        {blocks.length} block{blocks.length !== 1 ? 's' : ''}
      </p>
    </div>
  )
}

// ─── Three-dot Menu ───────────────────────────────────────────────────────────

function ThreeDotMenu({ project, onRename, onDuplicate, onDelete, onCopyLink }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function handler(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const isPublished = project.status === 'published'
  const publicLink = `${window.location.origin}/preview/${project.id}`

  const items = [
    { label: 'Rename', action: onRename },
    { label: 'Duplicate', action: onDuplicate },
    ...(isPublished ? [{ label: 'Copy public link', action: onCopyLink }] : []),
    { label: 'Delete', action: onDelete, danger: true },
  ]

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((p) => !p)
        }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#2A2A2A] transition-all duration-150"
        title="More options"
      >
        <MoreHorizontal size={15} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-44 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl shadow-2xl shadow-black/50 z-50 overflow-hidden py-1">
          {items.map(({ label, action, danger }) => (
            <button
              key={label}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpen(false)
                action?.()
              }}
              className={[
                'w-full text-left px-4 py-2 text-sm transition-colors duration-100',
                danger
                  ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
                  : 'text-gray-300 hover:bg-[#242424] hover:text-white',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Project Card ─────────────────────────────────────────────────────────────

function ProjectCard({ project, onEdit, onDelete, onRename, onDuplicate }) {
  const [hovered, setHovered] = useState(false)
  const isPublished = project.status === 'published'

  const handleCopyLink = useCallback(() => {
    const link = `${window.location.origin}/preview/${project.id}`
    navigator.clipboard.writeText(link).catch(() => {})
  }, [project.id])

  return (
    <div
      className="group relative rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden transition-all duration-200 hover:border-[#6366F1]/40 hover:shadow-xl hover:shadow-black/30 cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onEdit(project.id)}
    >
      {/* Thumbnail */}
      <div className="relative h-40 overflow-hidden bg-[#111111]">
        <PreviewThumbnail project={project} />

        {/* Hover overlay with Edit / Delete */}
        <div
          className={[
            'absolute inset-0 flex items-center justify-center gap-3 transition-all duration-200',
            hovered ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(2px)' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(project.id)
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold transition-colors duration-150 shadow-lg shadow-[#6366F1]/30"
          >
            <Edit3 size={14} />
            Edit
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(project)
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2A2A2A] hover:bg-red-500/20 hover:border-red-500/50 border border-transparent text-gray-300 hover:text-red-400 text-sm font-medium transition-colors duration-150"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        {/* Name row */}
        <div className="flex items-start justify-between gap-2">
          <h3
            className="text-sm font-semibold text-white truncate leading-tight flex-1 min-w-0"
            title={project.name}
          >
            {project.name}
          </h3>
          <ThreeDotMenu
            project={project}
            onRename={() => onRename(project)}
            onDuplicate={() => onDuplicate(project)}
            onDelete={() => onDelete(project)}
            onCopyLink={handleCopyLink}
          />
        </div>

        {/* Meta row */}
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          {/* Status badge */}
          <span
            className={[
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide',
              isPublished
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'bg-gray-700/40 text-gray-500 border border-gray-700/40',
            ].join(' ')}
          >
            <span
              className={[
                'w-1.5 h-1.5 rounded-full',
                isPublished ? 'bg-emerald-400' : 'bg-gray-600',
              ].join(' ')}
            />
            {isPublished ? 'Published' : 'Draft'}
          </span>

          {/* Visit count */}
          {isPublished && Number(project.visit_count) > 0 && (
            <span className="inline-flex items-center gap-1 text-[10px] text-gray-500">
              <BarChart3 size={10} />
              {Number(project.visit_count).toLocaleString()} visit{Number(project.visit_count) !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Last updated */}
        <div className="mt-2 flex items-center gap-1 text-[11px] text-gray-600">
          <Clock size={10} />
          <span>
            {project.updated_at ? timeAgo(project.updated_at) : project.created_at ? timeAgo(project.created_at) : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onNewProject }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-8">
      <div className="w-20 h-20 rounded-3xl bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center mb-6">
        <Folder size={32} className="text-gray-600" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
      <p className="text-gray-500 text-sm text-center max-w-sm mb-8 leading-relaxed">
        Create your first landing page project and start building with the visual editor.
      </p>
      <button
        type="button"
        onClick={onNewProject}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold transition-colors duration-150 shadow-lg shadow-[#6366F1]/25"
      >
        <Plus size={16} />
        Create your first project
      </button>
    </div>
  )
}

// ─── New Project Modal ────────────────────────────────────────────────────────

function NewProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  // Close on Escape
  useEffect(() => {
    function handler(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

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
        await onCreate(trimmed)
      } catch (err) {
        setError(err.message || 'Failed to create project.')
        setLoading(false)
      }
    },
    [name, onCreate]
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl shadow-2xl shadow-black/50 w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-white mb-1">New Project</h2>
        <p className="text-sm text-gray-500 mb-5">Give your landing page a name to get started.</p>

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
              placeholder="e.g. My Awesome Landing Page"
              maxLength={80}
              className={[
                'w-full bg-[#0F0F0F] border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none transition-colors duration-150',
                error ? 'border-red-500/60 focus:border-red-500' : 'border-[#2A2A2A] focus:border-[#6366F1]',
              ].join(' ')}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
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
              {loading ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Delete Confirmation Modal ────────────────────────────────────────────────

function DeleteModal({ project, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false)

  // Close on Escape
  useEffect(() => {
    function handler(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleConfirm = useCallback(async () => {
    setLoading(true)
    try {
      await onConfirm(project.id)
    } catch {
      setLoading(false)
    }
  }, [project, onConfirm])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl shadow-2xl shadow-black/50 w-full max-w-sm p-6">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
          <Trash2 size={20} className="text-red-400" />
        </div>
        <h2 className="text-base font-semibold text-white mb-1">Delete Project</h2>
        <p className="text-sm text-gray-400 mb-5 leading-relaxed">
          Are you sure you want to delete{' '}
          <span className="text-white font-medium">"{project.name}"</span>? This action cannot be
          undone.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#2A2A2A] text-sm font-medium text-gray-300 hover:bg-[#242424] hover:text-white transition-colors duration-150 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors duration-150 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Rename Modal ─────────────────────────────────────────────────────────────

function RenameModal({ project, onClose, onConfirm }) {
  const [name, setName] = useState(project.name)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.select()
    }, 50)
  }, [])

  useEffect(() => {
    function handler(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault()
      const trimmed = name.trim()
      if (!trimmed) {
        setError('Name cannot be empty.')
        return
      }
      if (trimmed === project.name) {
        onClose()
        return
      }
      setLoading(true)
      setError('')
      try {
        await onConfirm(project.id, trimmed)
      } catch (err) {
        setError(err.message || 'Failed to rename project.')
        setLoading(false)
      }
    },
    [name, project, onConfirm, onClose]
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl shadow-2xl shadow-black/50 w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-white mb-1">Rename Project</h2>
        <p className="text-sm text-gray-500 mb-5">Enter a new name for your project.</p>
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
              maxLength={80}
              className={[
                'w-full bg-[#0F0F0F] border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none transition-colors duration-150',
                error ? 'border-red-500/60 focus:border-red-500' : 'border-[#2A2A2A] focus:border-[#6366F1]',
              ].join(' ')}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#2A2A2A] text-sm font-medium text-gray-300 hover:bg-[#242424] hover:text-white transition-colors duration-150 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold transition-colors duration-150 disabled:opacity-50"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {loading ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Modal state
  const [showNewModal, setShowNewModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)   // project object
  const [renameTarget, setRenameTarget] = useState(null)   // project object

  // ── Fetch on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getProjects()
      .then((data) => {
        if (!cancelled) {
          setProjects(Array.isArray(data) ? data : [])
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load projects.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  // ── Actions ─────────────────────────────────────────────────────────────────

  const handleCreate = useCallback(
    async (name) => {
      const project = await createProject(name)
      navigate(`/editor/${project.id}`)
    },
    [navigate]
  )

  const handleEdit = useCallback(
    (id) => {
      navigate(`/editor/${id}`)
    },
    [navigate]
  )

  const handleDeleteConfirm = useCallback(async (id) => {
    await deleteProject(id)
    setProjects((prev) => prev.filter((p) => p.id !== id))
    setDeleteTarget(null)
  }, [])

  const handleRenameConfirm = useCallback(async (id, newName) => {
    // Optimistic update — no separate rename API call needed; updateProject used via api
    const { updateProject } = await import('../lib/api')
    await updateProject(id, { name: newName })
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: newName } : p))
    )
    setRenameTarget(null)
  }, [])

  const handleDuplicate = useCallback(async (project) => {
    try {
      const newProject = await createProject(`${project.name} (Copy)`)
      // Also copy blocks and status
      const { updateProject } = await import('../lib/api')
      await updateProject(newProject.id, {
        blocks: typeof project.blocks === 'string' ? project.blocks : JSON.stringify(project.blocks ?? []),
        status: 'draft',
      })
      setProjects((prev) => [
        ...prev,
        { ...newProject, name: `${project.name} (Copy)`, blocks: project.blocks, status: 'draft' },
      ])
    } catch (err) {
      console.error('Duplicate failed:', err)
    }
  }, [])

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-[#0F0F0F]/95 backdrop-blur border-b border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo / Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#6366F1] flex items-center justify-center shadow-lg shadow-[#6366F1]/30">
              <span className="text-white text-xs font-bold leading-none">S</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">Studio</h1>
              <p className="text-[10px] text-gray-600 leading-tight">Landing Pages</p>
            </div>
          </div>

          {/* New Project */}
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold transition-colors duration-150 shadow-lg shadow-[#6366F1]/20"
          >
            <Plus size={16} />
            New Project
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Stats row */}
        {!loading && projects.length > 0 && <StatsRow projects={projects} />}

        {/* Section header */}
        {!loading && projects.length > 0 && (
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              Projects
            </h2>
            <span className="text-xs text-gray-600">{projects.length} total</span>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && projects.length === 0 && !error && (
          <EmptyState onNewProject={() => setShowNewModal(true)} />
        )}

        {/* Project grid */}
        {!loading && projects.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEdit}
                onDelete={setDeleteTarget}
                onRename={setRenameTarget}
                onDuplicate={handleDuplicate}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Modals ── */}
      {showNewModal && (
        <NewProjectModal onClose={() => setShowNewModal(false)} onCreate={handleCreate} />
      )}
      {deleteTarget && (
        <DeleteModal
          project={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
      {renameTarget && (
        <RenameModal
          project={renameTarget}
          onClose={() => setRenameTarget(null)}
          onConfirm={handleRenameConfirm}
        />
      )}
    </div>
  )
}
