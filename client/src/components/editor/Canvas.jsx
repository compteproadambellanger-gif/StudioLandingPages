import React, { useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  useDroppable,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { LayoutGrid, Monitor, Tablet, Smartphone } from 'lucide-react'

import useEditorStore from '../../store/editorStore'
import useDragDrop from '../../hooks/useDragDrop'
import { BlockWrapper } from '../blocks'
import { BLOCK_COMPONENTS } from '../blocks'

// ─── Viewport config ────────────────────────────────────────────────────────

const VIEWPORT_CONFIG = {
  desktop: {
    maxWidth: '100%',
    label: 'Desktop',
    icon: Monitor,
    dims: 'Full width',
  },
  tablet: {
    maxWidth: '768px',
    label: 'Tablet',
    icon: Tablet,
    dims: '768px',
  },
  mobile: {
    maxWidth: '375px',
    label: 'Mobile',
    icon: Smartphone,
    dims: '375px',
  },
}

// ─── Empty state ─────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-8 select-none">
      <div
        className="w-full max-w-sm border-2 border-dashed border-[#2A2A2A] rounded-2xl flex flex-col items-center gap-5 py-16 px-8
          bg-[#111111] transition-colors duration-200 hover:border-[#6366F1]/40 hover:bg-[#131318] group"
      >
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center group-hover:border-[#6366F1]/30 transition-colors duration-200">
          <LayoutGrid size={24} className="text-gray-600 group-hover:text-[#6366F1]/70 transition-colors duration-200" />
        </div>

        {/* Text */}
        <div className="text-center">
          <p className="text-gray-300 font-semibold text-base mb-1">
            Drag blocks here to start
          </p>
          <p className="text-gray-600 text-sm leading-relaxed">
            Pick a block from the left panel and drop it here, or click the&nbsp;
            <span className="text-[#6366F1]/80">+</span> button on any block card.
          </p>
        </div>

        {/* Decorative dots */}
        <div className="flex gap-1.5 mt-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-[#2A2A2A] group-hover:bg-[#6366F1]/30 transition-colors duration-200"
              style={{ transitionDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Viewport indicator bar ───────────────────────────────────────────────────

function ViewportBar({ viewport }) {
  const cfg = VIEWPORT_CONFIG[viewport] ?? VIEWPORT_CONFIG.desktop
  const Icon = cfg.icon

  return (
    <div className="flex items-center justify-center gap-2 py-2 border-t border-[#1A1A1A] bg-[#0A0A0A] text-xs text-gray-600 select-none flex-shrink-0">
      <Icon size={12} className="text-gray-500" />
      <span className="font-medium text-gray-500">{cfg.label}</span>
      <span className="text-gray-700">·</span>
      <span className="font-mono text-gray-600">{cfg.dims}</span>
    </div>
  )
}

// ─── Library drag overlay preview ────────────────────────────────────────────

function LibraryDragPreview({ blockType }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#6366F1] text-white text-xs font-semibold shadow-lg shadow-[#6366F1]/40 select-none pointer-events-none">
      <span className="w-2 h-2 rounded-full bg-white/60" />
      {blockType}
    </div>
  )
}

// ─── Canvas inner (droppable) ─────────────────────────────────────────────────

/**
 * Wraps the page canvas content and registers it as a droppable target so that
 * library items can be dropped even when the block list is empty.
 */
function DroppableCanvas({ children, viewport, cfg }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-droppable' })

  return (
    <div
      ref={setNodeRef}
      className={[
        'bg-white min-h-screen shadow-2xl shadow-black/40 transition-all duration-150',
        viewport !== 'desktop' ? 'mx-auto' : '',
        isOver ? 'ring-2 ring-[#6366F1]/40' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={viewport !== 'desktop' ? { maxWidth: cfg.maxWidth } : undefined}
    >
      {children}
    </div>
  )
}

// ─── Canvas ──────────────────────────────────────────────────────────────────

/**
 * Central canvas area of the editor.
 * Reads all state from editorStore — no props required.
 */
export default function Canvas() {
  const blocks = useEditorStore((s) => s.blocks)
  const viewport = useEditorStore((s) => s.viewport)
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId)
  const selectBlock = useEditorStore((s) => s.selectBlock)
  const deselectBlock = useEditorStore((s) => s.deselectBlock)
  const removeBlock = useEditorStore((s) => s.removeBlock)

  const { sensors, handleDragStart, handleDragEnd, activeData } = useDragDrop()

  const cfg = VIEWPORT_CONFIG[viewport] ?? VIEWPORT_CONFIG.desktop

  const handleCanvasClick = useCallback(
    (e) => {
      // Deselect when clicking the bare canvas background
      if (e.target === e.currentTarget) deselectBlock()
    },
    [deselectBlock]
  )

  const blockIds = blocks.map((b) => b.id)

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#111111]">
      {/* Scrollable viewport wrapper */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Centering shell */}
        <div
          className="mx-auto transition-all duration-300 ease-in-out"
          style={{ maxWidth: cfg.maxWidth }}
          onClick={handleCanvasClick}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <DroppableCanvas viewport={viewport} cfg={cfg}>
              <SortableContext
                items={blockIds}
                strategy={verticalListSortingStrategy}
              >
                {blocks.length === 0 ? (
                  <EmptyState />
                ) : (
                  <div className="relative">
                    {blocks.map((block) => {
                      const BlockComponent = BLOCK_COMPONENTS[block.type]
                      if (!BlockComponent) return null

                      return (
                        <BlockWrapper
                          key={block.id}
                          block={block}
                          isSelected={selectedBlockId === block.id}
                          onSelect={selectBlock}
                          onDelete={removeBlock}
                        >
                          <BlockComponent {...(block.props ?? {})} />
                        </BlockWrapper>
                      )
                    })}
                  </div>
                )}
              </SortableContext>
            </DroppableCanvas>

            {/* DragOverlay — renders a floating ghost while dragging */}
            <DragOverlay dropAnimation={null}>
              {activeData?.fromLibrary ? (
                // Library drag: show a pill badge with the block type name
                <LibraryDragPreview blockType={activeData.blockType} />
              ) : activeData ? (
                // Existing block drag: show a semi-transparent placeholder
                <div className="opacity-50 bg-[#6366F1]/10 border-2 border-dashed border-[#6366F1]/40 rounded-lg h-16 w-full" />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Viewport indicator bar */}
      <ViewportBar viewport={viewport} />
    </div>
  )
}
