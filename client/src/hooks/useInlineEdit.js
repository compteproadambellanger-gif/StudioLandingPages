import { create } from 'zustand'

const useInlineEditStore = create((set) => ({
  editingId: null,
  editingField: null,
  startEdit: (id, field) => set({ editingId: id, editingField: field }),
  stopEdit: () => set({ editingId: null, editingField: null }),
}))

export function useInlineEdit() {
  const { editingId, editingField, startEdit, stopEdit } = useInlineEditStore()

  function isEditing(blockId, field) {
    return editingId === blockId && editingField === field
  }

  return { editingId, editingField, startEdit, stopEdit, isEditing }
}
