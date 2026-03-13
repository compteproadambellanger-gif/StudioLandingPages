import React, { useState, useCallback, useMemo } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { nanoid } from 'nanoid'
import { Plus, Search, LayoutTemplate, Users, Navigation } from 'lucide-react'

import useEditorStore from '../../store/editorStore'
import { DEFAULT_BLOCK_PROPS } from '../blocks'

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'layout', label: 'Layout', icon: LayoutTemplate, blocks: ['hero', 'features', 'cta'] },
  { id: 'social', label: 'Social Proof', icon: Users, blocks: ['testimonials'] },
  { id: 'navigation', label: 'Navigation', icon: Navigation, blocks: ['footer'] },
]

// ─── Block metadata ───────────────────────────────────────────────────────────

const BLOCK_META = {
  hero: {
    label: 'Hero',
    description: 'Full-width hero section with headline and CTA',
  },
  features: {
    label: 'Features',
    description: 'Grid of feature highlights with icons',
  },
  cta: {
    label: 'Call to Action',
    description: 'Conversion-focused CTA section',
  },
  testimonials: {
    label: 'Testimonials',
    description: 'Social proof cards with star ratings',
  },
  footer: {
    label: 'Footer',
    description: 'Site footer with links and copyright',
  },
}

// ─── SVG Thumbnails ───────────────────────────────────────────────────────────

function HeroThumbnail() {
  return (
    <svg viewBox="0 0 120 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Background gradient */}
      <defs>
        <linearGradient id="heroGrad" x1="0" y1="0" x2="120" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <rect width="120" height="68" rx="4" fill="url(#heroGrad)" />
      {/* Badge */}
      <rect x="44" y="10" width="32" height="5" rx="2.5" fill="#6366F1" opacity="0.6" />
      {/* Headline */}
      <rect x="20" y="20" width="80" height="7" rx="3" fill="#E5E7EB" opacity="0.8" />
      <rect x="32" y="30" width="56" height="5" rx="2.5" fill="#9CA3AF" opacity="0.5" />
      {/* CTA buttons */}
      <rect x="34" y="42" width="24" height="9" rx="4" fill="#6366F1" opacity="0.9" />
      <rect x="62" y="42" width="24" height="9" rx="4" fill="#374151" opacity="0.5" />
    </svg>
  )
}

function FeaturesThumbnail() {
  return (
    <svg viewBox="0 0 120 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="120" height="68" rx="4" fill="#111827" opacity="0.5" />
      {/* Title */}
      <rect x="32" y="8" width="56" height="5" rx="2.5" fill="#E5E7EB" opacity="0.6" />
      <rect x="40" y="16" width="40" height="4" rx="2" fill="#6B7280" opacity="0.4" />
      {/* Feature cards — 3 cols */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${10 + i * 37}, 26)`}>
          <rect width="30" height="32" rx="3" fill="#1F2937" opacity="0.8" />
          <rect x="9" y="5" width="12" height="12" rx="2" fill="#6366F1" opacity="0.5" />
          <rect x="4" y="22" width="22" height="3" rx="1.5" fill="#9CA3AF" opacity="0.4" />
          <rect x="7" y="27" width="16" height="2.5" rx="1.25" fill="#6B7280" opacity="0.3" />
        </g>
      ))}
    </svg>
  )
}

function TestimonialsThumbnail() {
  return (
    <svg viewBox="0 0 120 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="120" height="68" rx="4" fill="#0F0F0F" opacity="0.6" />
      <rect x="32" y="7" width="56" height="5" rx="2.5" fill="#E5E7EB" opacity="0.6" />
      {/* Testimonial cards */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${8 + i * 37}, 18)`}>
          <rect width="32" height="44" rx="3" fill="#1A1A1A" stroke="#2A2A2A" strokeWidth="0.5" />
          {/* Stars */}
          {[0, 1, 2, 3, 4].map((s) => (
            <rect key={s} x={4 + s * 5} y="5" width="3.5" height="3.5" rx="0.5" fill="#F59E0B" opacity="0.8" />
          ))}
          {/* Quote lines */}
          <rect x="4" y="14" width="24" height="2.5" rx="1.25" fill="#6B7280" opacity="0.4" />
          <rect x="4" y="18.5" width="20" height="2.5" rx="1.25" fill="#6B7280" opacity="0.3" />
          <rect x="4" y="23" width="16" height="2.5" rx="1.25" fill="#6B7280" opacity="0.25" />
          {/* Avatar */}
          <circle cx="9" cy="36" r="5" fill="#374151" />
          {/* Name */}
          <rect x="17" y="33" width="12" height="2.5" rx="1.25" fill="#9CA3AF" opacity="0.5" />
          <rect x="17" y="37" width="9" height="2" rx="1" fill="#6B7280" opacity="0.35" />
        </g>
      ))}
    </svg>
  )
}

function CTAThumbnail() {
  return (
    <svg viewBox="0 0 120 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <linearGradient id="ctaGrad" x1="0" y1="0" x2="120" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <rect width="120" height="68" rx="4" fill="url(#ctaGrad)" />
      {/* Headline */}
      <rect x="18" y="14" width="84" height="7" rx="3" fill="#E5E7EB" opacity="0.85" />
      <rect x="28" y="25" width="64" height="5" rx="2.5" fill="#9CA3AF" opacity="0.5" />
      <rect x="38" y="33" width="44" height="4" rx="2" fill="#9CA3AF" opacity="0.35" />
      {/* CTA area */}
      <rect x="28" y="44" width="30" height="10" rx="5" fill="#6366F1" />
      <rect x="62" y="44" width="30" height="10" rx="5" fill="#1F2937" opacity="0.5" />
    </svg>
  )
}

function FooterThumbnail() {
  return (
    <svg viewBox="0 0 120 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="120" height="68" rx="4" fill="#111111" />
      {/* Logo area */}
      <rect x="8" y="8" width="28" height="6" rx="3" fill="#E5E7EB" opacity="0.7" />
      <rect x="8" y="17" width="50" height="3" rx="1.5" fill="#6B7280" opacity="0.35" />
      {/* Link columns */}
      {[0, 1, 2].map((col) => (
        <g key={col} transform={`translate(${72 + col * 17}, 8)`}>
          <rect width="13" height="3" rx="1.5" fill="#9CA3AF" opacity="0.5" />
          {[0, 1, 2, 3].map((row) => (
            <rect key={row} y={7 + row * 5} width="10" height="2.5" rx="1.25" fill="#6B7280" opacity="0.3" />
          ))}
        </g>
      ))}
      {/* Divider */}
      <rect x="8" y="50" width="104" height="0.5" fill="#2A2A2A" />
      {/* Copyright */}
      <rect x="8" y="55" width="50" height="3" rx="1.5" fill="#4B5563" opacity="0.4" />
      {/* Social icons */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={96 + i * 8} cy="56.5" r="3" fill="#374151" opacity="0.6" />
      ))}
    </svg>
  )
}

const BLOCK_THUMBNAILS = {
  hero: HeroThumbnail,
  features: FeaturesThumbnail,
  testimonials: TestimonialsThumbnail,
  cta: CTAThumbnail,
  footer: FooterThumbnail,
}

// ─── Draggable block card ─────────────────────────────────────────────────────

function DraggableBlockCard({ blockType, onAdd }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${blockType}`,
    data: { type: blockType, fromLibrary: true },
  })

  const meta = BLOCK_META[blockType] ?? { label: blockType, description: '' }
  const Thumbnail = BLOCK_THUMBNAILS[blockType]

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={[
        'group relative rounded-xl overflow-hidden cursor-grab active:cursor-grabbing',
        'bg-[#111111] border transition-all duration-150',
        isDragging
          ? 'opacity-50 border-[#6366F1]/60 shadow-lg shadow-[#6366F1]/20'
          : 'border-[#2A2A2A] hover:border-[#6366F1]/40 hover:bg-[#151518]',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Thumbnail */}
      <div className="w-full h-16 bg-[#0A0A0A] overflow-hidden">
        {Thumbnail ? (
          <Thumbnail />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-xs text-gray-700">{meta.label}</span>
          </div>
        )}
      </div>

      {/* Info row */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-300 truncate leading-tight">
            {meta.label}
          </p>
          <p className="text-[10px] text-gray-600 truncate leading-tight mt-0.5">
            {meta.description}
          </p>
        </div>

        {/* Add button */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()} // prevent drag start
          onClick={(e) => {
            e.stopPropagation()
            onAdd(blockType)
          }}
          className="ml-2 flex-shrink-0 w-6 h-6 rounded-md bg-[#1A1A1A] border border-[#2A2A2A] text-gray-500
            hover:bg-[#6366F1] hover:border-[#6366F1] hover:text-white
            flex items-center justify-center transition-all duration-150"
          title={`Add ${meta.label} block`}
        >
          <Plus size={12} />
        </button>
      </div>
    </div>
  )
}

// ─── BlockLibrary ─────────────────────────────────────────────────────────────

/**
 * Left sidebar — shows all available block types, organized by category.
 * Supports drag-from-library and click-to-add.
 */
export default function BlockLibrary() {
  const addBlock = useEditorStore((s) => s.addBlock)
  const [search, setSearch] = useState('')

  const handleAdd = useCallback(
    (blockType) => {
      addBlock({
        id: nanoid(),
        type: blockType,
        props: { ...(DEFAULT_BLOCK_PROPS[blockType] ?? {}) },
      })
    },
    [addBlock]
  )

  const query = search.trim().toLowerCase()

  const filteredCategories = useMemo(() => {
    if (!query) return CATEGORIES
    return CATEGORIES.map((cat) => ({
      ...cat,
      blocks: cat.blocks.filter((bt) => {
        const meta = BLOCK_META[bt]
        return (
          bt.includes(query) ||
          meta?.label.toLowerCase().includes(query) ||
          meta?.description.toLowerCase().includes(query)
        )
      }),
    })).filter((cat) => cat.blocks.length > 0)
  }, [query])

  return (
    <aside
      className="flex flex-col h-full bg-[#1A1A1A] border-r border-[#2A2A2A] w-64 flex-shrink-0"
      style={{ userSelect: 'none' }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-[#2A2A2A] flex-shrink-0">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3">
          Blocks
        </h2>

        {/* Search */}
        <div className="relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blocks…"
            className="w-full bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#6366F1] transition-colors duration-150"
          />
        </div>
      </div>

      {/* Category list (scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {filteredCategories.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-8">
            No blocks match "{search}"
          </p>
        ) : (
          filteredCategories.map((cat) => {
            const Icon = cat.icon
            return (
              <section key={cat.id}>
                {/* Category label */}
                <div className="flex items-center gap-1.5 mb-2 px-1">
                  <Icon size={11} className="text-gray-600" />
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-gray-600">
                    {cat.label}
                  </span>
                </div>

                {/* Block cards */}
                <div className="space-y-2">
                  {cat.blocks.map((blockType) => (
                    <DraggableBlockCard
                      key={blockType}
                      blockType={blockType}
                      onAdd={handleAdd}
                    />
                  ))}
                </div>
              </section>
            )
          })
        )}
      </div>
    </aside>
  )
}
