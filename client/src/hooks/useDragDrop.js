import { useState } from 'react'
import {
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable'
import { nanoid } from 'nanoid'
import useEditorStore from '../store/editorStore'
import { DEFAULT_BLOCK_PROPS } from '../components/blocks'

/**
 * useDragDrop
 *
 * Provides configured dnd-kit sensors and drag handlers for:
 *   1. Reordering existing blocks within the canvas (sortable).
 *   2. Dropping a new block from the BlockLibrary onto the canvas.
 *
 * Usage:
 *   const { sensors, handleDragStart, handleDragEnd, activeData } = useDragDrop()
 *
 *   <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
 *     <SortableContext items={blocks.map(b => b.id)}>
 *       ...
 *     </SortableContext>
 *     <DragOverlay>
 *       {activeData?.fromLibrary ? <LibraryPreview ... /> : null}
 *     </DragOverlay>
 *   </DndContext>
 *
 * Returns:
 *   sensors         {SensorDescriptor[]} – pointer + keyboard sensors for DndContext
 *   handleDragStart {Function}           – DragStartEvent handler
 *   handleDragEnd   {Function}           – DragEndEvent handler
 *   activeData      {object|null}        – data about the item currently being dragged
 */
function useDragDrop() {
  const blocks = useEditorStore((s) => s.blocks)
  const reorderBlocks = useEditorStore((s) => s.reorderBlocks)
  const addBlock = useEditorStore((s) => s.addBlock)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Require the pointer to move by at least 5px before starting a drag.
      // This prevents accidental drags when clicking block controls.
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Tracks what is currently being dragged for DragOverlay rendering.
  // Shape: { fromLibrary: true, blockType: string }
  //      | { fromLibrary: false, blockId: string }
  //      | null
  const [activeData, setActiveData] = useState(null)

  /**
   * Called by DndContext when a drag operation begins.
   * @param {import('@dnd-kit/core').DragStartEvent} event
   */
  function handleDragStart(event) {
    const { active } = event
    if (active.data.current?.fromLibrary) {
      setActiveData({ fromLibrary: true, blockType: active.data.current.type })
    } else {
      setActiveData({ fromLibrary: false, blockId: active.id })
    }
  }

  /**
   * Called by DndContext when a drag operation ends.
   *
   * - If dragging from library: insert a new block at the drop position.
   * - If reordering: move the block to the new position.
   *
   * @param {import('@dnd-kit/core').DragEndEvent} event
   */
  function handleDragEnd(event) {
    setActiveData(null)
    const { active, over } = event

    // Dropped outside any droppable — do nothing
    if (!over) return

    if (active.data.current?.fromLibrary) {
      // ── Drop from library: create and insert a new block ──────────────────
      const blockType = active.data.current.type
      const newBlock = {
        id: nanoid(),
        type: blockType,
        props: { ...DEFAULT_BLOCK_PROPS[blockType] },
      }

      // If dropped over an existing block, insert after it; otherwise append.
      const overIndex = blocks.findIndex((b) => b.id === over.id)
      if (overIndex >= 0) {
        const newBlocks = [...blocks]
        newBlocks.splice(overIndex + 1, 0, newBlock)
        reorderBlocks(newBlocks)
      } else {
        addBlock(newBlock)
      }
    } else {
      // ── Reorder existing blocks ───────────────────────────────────────────
      if (active.id === over.id) return

      const oldIndex = blocks.findIndex((b) => b.id === active.id)
      const newIndex = blocks.findIndex((b) => b.id === over.id)

      if (oldIndex === -1 || newIndex === -1) return

      reorderBlocks(arrayMove(blocks, oldIndex, newIndex))
    }
  }

  return { sensors, handleDragStart, handleDragEnd, activeData }
}

export default useDragDrop
