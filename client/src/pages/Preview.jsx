import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Monitor, Tablet, Smartphone, ArrowLeft, Zap, Eye, EyeOff, Check, Loader2 } from 'lucide-react'

import { getProject, publishProject } from '../lib/api'
import { BLOCK_COMPONENTS } from '../components/blocks'
import { gsap, ScrollTrigger, ANIMATIONS, useScrollAnimation } from '../lib/gsap'

// ─── Viewport config ──────────────────────────────────────────────────────────

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', icon: Monitor, maxWidth: '100%' },
  { id: 'tablet', label: 'Tablet', icon: Tablet, maxWidth: '768px' },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, maxWidth: '375px' },
]

// ─── Top Preview Bar ──────────────────────────────────────────────────────────

function PreviewBar({ project, viewport, onViewportChange, onBack, barVisible, onToggleBar }) {
  const navigate = useNavigate()
  const [publishing, setPublishing] = useState(false)
  const [publishDone, setPublishDone] = useState(false)

  const handlePublish = useCallback(async () => {
    if (!project?.id || publishing) return
    setPublishing(true)
    setPublishDone(false)
    try {
      await publishProject(project.id)
      setPublishDone(true)
      setTimeout(() => setPublishDone(false), 3000)
    } catch (err) {
      console.error('Publish failed:', err)
    } finally {
      setPublishing(false)
    }
  }, [project, publishing])

  const handleBackToEditor = useCallback(() => {
    if (project?.id) {
      navigate(`/editor/${project.id}`)
    } else {
      onBack()
    }
  }, [project, navigate, onBack])

  // Collapsed toggle button (shown when bar is hidden)
  if (!barVisible) {
    return (
      <button
        type="button"
        onClick={onToggleBar}
        className="fixed top-3 right-3 z-50 w-9 h-9 rounded-xl bg-[#1A1A1A]/90 border border-[#2A2A2A] text-gray-400 hover:text-white hover:bg-[#242424] transition-all duration-150 flex items-center justify-center shadow-lg backdrop-blur"
        title="Show preview bar"
      >
        <Eye size={15} />
      </button>
    )
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-12 flex items-center justify-between px-4 bg-[#0F0F0F]/95 backdrop-blur border-b border-[#1A1A1A] shadow-lg shadow-black/30">
      {/* Left: mode label + back */}
      <div className="flex items-center gap-3 flex-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#6366F1] shadow-[0_0_6px_rgba(99,102,241,0.7)]" />
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Preview Mode
          </span>
        </div>

        {project?.name && (
          <>
            <span className="w-px h-4 bg-[#2A2A2A]" />
            <span className="text-xs text-gray-600 truncate max-w-[200px]">{project.name}</span>
          </>
        )}
      </div>

      {/* Center: viewport toggle */}
      <div className="flex items-center gap-1 bg-[#1A1A1A] rounded-xl p-1 border border-[#2A2A2A]">
        {VIEWPORTS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onViewportChange(id)}
            title={label}
            className={[
              'flex items-center justify-center w-8 h-7 rounded-lg transition-all duration-150',
              viewport === id
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/30'
                : 'text-gray-500 hover:text-gray-300 hover:bg-[#2A2A2A]',
            ].join(' ')}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>

      {/* Right: hide bar, back to editor, publish */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        {/* Hide bar */}
        <button
          type="button"
          onClick={onToggleBar}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:text-gray-300 hover:bg-[#1A1A1A] transition-all duration-150"
          title="Hide preview bar"
        >
          <EyeOff size={14} />
        </button>

        <span className="w-px h-4 bg-[#2A2A2A]" />

        {/* Back to editor */}
        <button
          type="button"
          onClick={handleBackToEditor}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300 border border-[#2A2A2A] hover:bg-[#1A1A1A] hover:text-white hover:border-[#3A3A3A] transition-all duration-150"
        >
          <ArrowLeft size={13} />
          Back to Editor
        </button>

        {/* Publish */}
        <button
          type="button"
          onClick={handlePublish}
          disabled={!project?.id || publishing}
          className={[
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
            publishing || !project?.id
              ? 'bg-[#4F51C4] text-white/70 cursor-not-allowed'
              : publishDone
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-[#6366F1] hover:bg-indigo-500 text-white shadow-md shadow-[#6366F1]/20',
          ].join(' ')}
        >
          {publishing ? (
            <Loader2 size={12} className="animate-spin" />
          ) : publishDone ? (
            <Check size={12} />
          ) : (
            <Zap size={12} />
          )}
          {publishing ? 'Publishing…' : publishDone ? 'Published!' : 'Publish'}
        </button>
      </div>
    </div>
  )
}

// ─── Loading Screen ───────────────────────────────────────────────────────────

function PreviewLoading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-[#6366F1]/20 border-t-[#6366F1] rounded-full animate-spin" />
        <p className="text-sm text-gray-400">Loading preview…</p>
      </div>
    </div>
  )
}

// ─── Error Screen ─────────────────────────────────────────────────────────────

function PreviewError({ message, onBack }) {
  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-8">
      <div className="text-center max-w-sm">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <span className="text-red-400 text-xl">!</span>
        </div>
        <h2 className="text-lg font-semibold text-white mb-2">Preview Unavailable</h2>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">{message}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] text-sm font-medium text-gray-300 hover:bg-[#242424] hover:text-white transition-colors duration-150"
        >
          Go Back
        </button>
      </div>
    </div>
  )
}

// ─── Preview Page ─────────────────────────────────────────────────────────────

/**
 * Full-screen live preview of a published/draft landing page.
 *
 * Features:
 * - Fetches project by :projectId param
 * - Renders all blocks in sequence using the same block components as the editor
 * - Top bar: "Preview Mode" label, viewport toggle, "Back to Editor" button, "Publish" button
 * - Bar can be toggled hidden for distraction-free preview
 * - Viewport toggle changes preview container max-width (desktop/tablet/mobile)
 * - Blocks rendered with their actual props (as they would appear on the published page)
 * - GSAP ScrollTrigger animations applied to each block on scroll entrance
 */
export default function Preview() {
  const { projectId } = useParams()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [blocks, setBlocks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [viewport, setViewport] = useState('desktop')
  const [barVisible, setBarVisible] = useState(true)

  const previewRef = useRef(null)

  // ── Fetch project ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!projectId) {
      setError('No project ID specified.')
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    getProject(projectId)
      .then((data) => {
        if (cancelled) return

        let parsedBlocks = data.page_json
        if (typeof parsedBlocks === 'string') {
          try {
            parsedBlocks = JSON.parse(parsedBlocks)
          } catch {
            parsedBlocks = []
          }
        }

        setProject(data)
        setBlocks(Array.isArray(parsedBlocks) ? parsedBlocks : [])
        setLoading(false)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load preview.')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  // ── GSAP ScrollTrigger animations ─────────────────────────────────────────
  useEffect(() => {
    if (loading || blocks.length === 0) return
    if (!previewRef.current) return

    const elements = previewRef.current.querySelectorAll('.block-animate')

    // Set initial hidden state for all animatable elements
    elements.forEach(el => {
      const anim = el.dataset.animation
      if (!anim || anim === 'none' || !ANIMATIONS[anim]) return
      gsap.set(el, ANIMATIONS[anim].from)
    })

    // Create ScrollTrigger-driven tweens for each element
    elements.forEach(el => {
      const anim = el.dataset.animation
      if (!anim || anim === 'none' || !ANIMATIONS[anim]) return
      const { from, ...tweenProps } = ANIMATIONS[anim]
      gsap.to(el, {
        ...tweenProps,
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      })
    })

    // Cleanup: kill all ScrollTrigger instances on unmount
    return () => {
      ScrollTrigger.getAll().forEach(st => st.kill())
    }
  }, [blocks, loading])

  const handleBack = useCallback(() => {
    navigate(-1)
  }, [navigate])

  const cfg = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0]

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <>
        <PreviewBar
          project={null}
          viewport={viewport}
          onViewportChange={setViewport}
          onBack={handleBack}
          barVisible={barVisible}
          onToggleBar={() => setBarVisible((p) => !p)}
        />
        <div style={{ paddingTop: barVisible ? '48px' : '0' }}>
          <PreviewLoading />
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <PreviewBar
          project={null}
          viewport={viewport}
          onViewportChange={setViewport}
          onBack={handleBack}
          barVisible={barVisible}
          onToggleBar={() => setBarVisible((p) => !p)}
        />
        <div style={{ paddingTop: barVisible ? '48px' : '0' }}>
          <PreviewError message={error} onBack={handleBack} />
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#111111]">
      {/* Top bar */}
      <PreviewBar
        project={project}
        viewport={viewport}
        onViewportChange={setViewport}
        onBack={handleBack}
        barVisible={barVisible}
        onToggleBar={() => setBarVisible((p) => !p)}
      />

      {/* Preview container */}
      <div
        className="transition-all duration-300"
        style={{ paddingTop: barVisible ? '48px' : '0' }}
      >
        {/* Viewport shell */}
        <div
          className="mx-auto transition-all duration-300 ease-in-out"
          style={{ maxWidth: cfg.maxWidth }}
        >
          {/* White page background — simulates the actual landing page */}
          <div
            ref={previewRef}
            className={[
              'bg-white min-h-screen',
              viewport !== 'desktop' ? 'shadow-2xl shadow-black/60' : '',
            ].join(' ')}
          >
            {blocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <div className="w-16 h-16 rounded-3xl bg-gray-100 flex items-center justify-center">
                  <Eye size={28} className="text-gray-300" />
                </div>
                <p className="text-gray-400 text-sm">This page has no blocks yet.</p>
              </div>
            ) : (
              blocks.map((block) => {
                const BlockComponent = BLOCK_COMPONENTS[block.type]
                if (!BlockComponent) return null

                const style = {}
                if (block.props?.paddingTop) style.paddingTop = `${block.props.paddingTop}px`
                if (block.props?.paddingBottom) style.paddingBottom = `${block.props.paddingBottom}px`

                return (
                  <div
                    key={block.id}
                    className="block-animate"
                    data-animation={block.props?.animation || 'fadeUp'}
                    style={style}
                  >
                    <BlockComponent {...(block.props ?? {})} />
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
