import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

/**
 * Push the current blocks array onto the history stack.
 * - Drops any "future" entries that exist beyond the current index (redo branch).
 * - Trims the history to maxHistory entries.
 *
 * Must be called on the immer draft state.
 *
 * @param {Object} state - Immer draft of the store state
 */
function pushHistory(state) {
  // Discard redo branch
  state.history = state.history.slice(0, state.historyIndex + 1);

  // Save a snapshot of the current blocks
  state.history.push(JSON.parse(JSON.stringify(state.blocks)));

  // Trim oldest entries if we exceed maxHistory
  if (state.history.length > state.maxHistory) {
    state.history = state.history.slice(state.history.length - state.maxHistory);
  }

  state.historyIndex = state.history.length - 1;
}

const useEditorStore = create(
  immer((set) => ({
    // ─── Project ────────────────────────────────────────────────────────────────
    projectId: null,
    projectName: 'Untitled Project',
    projectStatus: 'draft',

    // ─── Blocks ─────────────────────────────────────────────────────────────────
    blocks: [],

    // ─── Selection ──────────────────────────────────────────────────────────────
    selectedBlockId: null,

    // ─── UI ─────────────────────────────────────────────────────────────────────
    viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
    isDirty: false,
    isSaving: false,
    lastSaved: null,

    // ─── History ────────────────────────────────────────────────────────────────
    history: [],
    historyIndex: -1,
    maxHistory: 50,

    // ─── Actions ────────────────────────────────────────────────────────────────

    /**
     * Initialize the store with a loaded project.
     * Resets history so the loaded state is the baseline.
     */
    setProject: (id, name, status, blocks) =>
      set((state) => {
        state.projectId = id;
        state.projectName = name;
        state.projectStatus = status;
        state.blocks = blocks ?? [];
        state.selectedBlockId = null;
        state.isDirty = false;
        state.isSaving = false;
        // Reset history to reflect the freshly loaded state
        state.history = [JSON.parse(JSON.stringify(state.blocks))];
        state.historyIndex = 0;
      }),

    /** Update the project name and mark the project dirty. */
    setProjectName: (name) =>
      set((state) => {
        state.projectName = name;
        state.isDirty = true;
      }),

    /** Append a block to the canvas and record a history snapshot. */
    addBlock: (block) =>
      set((state) => {
        pushHistory(state);
        state.blocks.push(block);
        state.isDirty = true;
      }),

    /** Remove a block by id and record a history snapshot. */
    removeBlock: (id) =>
      set((state) => {
        pushHistory(state);
        state.blocks = state.blocks.filter((b) => b.id !== id);
        if (state.selectedBlockId === id) {
          state.selectedBlockId = null;
        }
        state.isDirty = true;
      }),

    /**
     * Merge `changes` into the block matching `id` and record a history snapshot.
     * Performs a shallow merge so callers only need to pass changed keys.
     */
    updateBlock: (id, changes) =>
      set((state) => {
        pushHistory(state);
        const block = state.blocks.find((b) => b.id === id);
        if (block) {
          Object.assign(block, changes);
          state.isDirty = true;
        }
      }),

    /** Replace the entire blocks array (used after drag-and-drop reordering). */
    reorderBlocks: (newBlocks) =>
      set((state) => {
        pushHistory(state);
        state.blocks = newBlocks;
        state.isDirty = true;
      }),

    /** Set the currently selected block. */
    selectBlock: (id) =>
      set((state) => {
        state.selectedBlockId = id;
      }),

    /** Clear the block selection. */
    deselectBlock: () =>
      set((state) => {
        state.selectedBlockId = null;
      }),

    /** Switch the preview viewport. */
    setViewport: (v) =>
      set((state) => {
        state.viewport = v;
      }),

    setIsDirty: (bool) =>
      set((state) => {
        state.isDirty = bool;
      }),

    setIsSaving: (bool) =>
      set((state) => {
        state.isSaving = bool;
      }),

    setLastSaved: (date) =>
      set((state) => {
        state.lastSaved = date;
      }),

    /**
     * Undo the last action by stepping back one entry in the history stack.
     * Does nothing if already at the beginning of history.
     */
    undo: () =>
      set((state) => {
        if (state.historyIndex <= 0) return;
        state.historyIndex -= 1;
        state.blocks = JSON.parse(JSON.stringify(state.history[state.historyIndex]));
        state.isDirty = true;
      }),

    /**
     * Redo the last undone action by stepping forward one entry in the history stack.
     * Does nothing if already at the most recent entry.
     */
    redo: () =>
      set((state) => {
        if (state.historyIndex >= state.history.length - 1) return;
        state.historyIndex += 1;
        state.blocks = JSON.parse(JSON.stringify(state.history[state.historyIndex]));
        state.isDirty = true;
      }),
  }))
);

export default useEditorStore;
