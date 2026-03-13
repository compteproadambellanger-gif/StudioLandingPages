import React, { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Trash2, GripVertical, Layers } from 'lucide-react'

const BLOCK_TYPE_LABELS = {
  hero: 'Hero',
  features: 'Features',
  testimonials: 'Testimonials',
  cta: 'Call to Action',
  footer: 'Footer',
  text: 'Text',
  image: 'Image',
  video: 'Video',
  pricing: 'Pricing',
  faq: 'FAQ',
  contact: 'Contact',
}

export default function BlockWrapper({ block, isSelected, onSelect, onDelete, children }) {
  const [isHovered, setIsHovered] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block?.id || 'unknown' })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
  }

  const blockLabel = BLOCK_TYPE_LABELS[block?.type] || block?.type || 'Block'

  const handleSelect = (e) => {
    e.stopPropagation()
    onSelect?.(block?.id)
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete?.(block?.id)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        relative group cursor-pointer transition-all duration-150
        ${isSelected ? 'ring-2 ring-[#6366F1] ring-offset-2 ring-offset-[#1A1A1A] rounded-sm' : ''}
        ${isDragging ? 'shadow-2xl shadow-black/50 rounded-sm' : ''}
      `}
      onClick={handleSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...attributes}
    >
      {/* Hover border highlight */}
      {!isSelected && isHovered && !isDragging && (
        <div className="absolute inset-0 ring-1 ring-[#6366F155] pointer-events-none rounded-sm z-10" />
      )}

      {/* Floating Toolbar */}
      {(isHovered || isSelected) && !isDragging && (
        <div
          className="absolute top-3 right-3 z-50 flex items-center gap-1.5 select-none"
          style={{ pointerEvents: 'all' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Block type badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#1A1A1A] border border-[#2A2A2A] text-gray-300 shadow-lg">
            <Layers size={11} className="text-[#6366F1]" />
            {blockLabel}
          </div>

          {/* Delete button */}
          <button
            onClick={handleDelete}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-all duration-150 shadow-lg"
            title="Delete block"
          >
            <Trash2 size={13} />
          </button>

          {/* Drag handle */}
          <button
            className="w-7 h-7 flex items-center justify-center rounded-md bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400 hover:text-white hover:border-[#6366F155] hover:bg-[#6366F115] transition-all duration-150 shadow-lg cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
            {...listeners}
          >
            <GripVertical size={13} />
          </button>
        </div>
      )}

      {/* Drag handle — persistent left-side strip (visible on hover) */}
      <div
        className={`
          absolute left-0 top-0 bottom-0 w-1 rounded-l-sm z-20 transition-all duration-150
          ${isSelected ? 'bg-[#6366F1]' : isHovered ? 'bg-[#6366F166]' : 'bg-transparent'}
        `}
      />

      {/* Selected indicator top bar */}
      {isSelected && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] z-20 rounded-t-sm" />
      )}

      {/* Block content */}
      <div className="relative">
        {children}
      </div>
    </div>
  )
}
