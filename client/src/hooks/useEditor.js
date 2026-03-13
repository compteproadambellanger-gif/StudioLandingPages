import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useEditorStore from '../store/editorStore';
import { getProject, createProject, updateProject } from '../lib/api';
import { useToast } from '../components/ui/Toast';

/**
 * useEditor
 *
 * Provides all editor store state plus async actions that coordinate API calls
 * with store mutations:
 *
 *   saveProject()          – persist current blocks to the backend
 *   loadProject(id)        – fetch a project and initialize the store
 *   createNewProject(name) – create a project on the backend, then navigate to its editor
 */
function useEditor() {
  const navigate = useNavigate();
  const toast = useToast();

  // ─── Store state ────────────────────────────────────────────────────────────
  const projectId = useEditorStore((s) => s.projectId);
  const projectName = useEditorStore((s) => s.projectName);
  const projectStatus = useEditorStore((s) => s.projectStatus);
  const blocks = useEditorStore((s) => s.blocks);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const viewport = useEditorStore((s) => s.viewport);
  const isDirty = useEditorStore((s) => s.isDirty);
  const isSaving = useEditorStore((s) => s.isSaving);
  const lastSaved = useEditorStore((s) => s.lastSaved);
  const history = useEditorStore((s) => s.history);
  const historyIndex = useEditorStore((s) => s.historyIndex);
  const maxHistory = useEditorStore((s) => s.maxHistory);

  // ─── Store actions ───────────────────────────────────────────────────────────
  const setProject = useEditorStore((s) => s.setProject);
  const setProjectName = useEditorStore((s) => s.setProjectName);
  const addBlock = useEditorStore((s) => s.addBlock);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const reorderBlocks = useEditorStore((s) => s.reorderBlocks);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const deselectBlock = useEditorStore((s) => s.deselectBlock);
  const setViewport = useEditorStore((s) => s.setViewport);
  const setIsDirty = useEditorStore((s) => s.setIsDirty);
  const setIsSaving = useEditorStore((s) => s.setIsSaving);
  const setLastSaved = useEditorStore((s) => s.setLastSaved);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  // ─── Async actions ───────────────────────────────────────────────────────────

  /**
   * Persist the current editor state to the backend.
   * Updates isSaving flag, then on success clears isDirty and records lastSaved.
   */
  const saveProject = useCallback(async () => {
    if (!projectId) {
      throw new Error('Cannot save: no project is loaded.');
    }

    setIsSaving(true);
    try {
      await updateProject(projectId, {
        name: projectName,
        page_json: JSON.stringify(blocks),
        status: projectStatus,
      });
      setLastSaved(new Date());
      setIsDirty(false);
      toast.success('Project saved');
    } catch (err) {
      toast.error(err.message || 'Save failed');
      throw err;
    } finally {
      // Always clear the saving flag, even on error
      setIsSaving(false);
    }
  }, [projectId, projectName, blocks, projectStatus, setIsSaving, setLastSaved, setIsDirty, toast]);

  /**
   * Fetch a project from the backend and initialize the editor store with its data.
   * @param {number|string} id
   */
  const loadProject = useCallback(
    async (id) => {
      const project = await getProject(id);

      // page_json may be stored as a JSON string in the database
      let parsedBlocks = project.page_json;
      if (typeof parsedBlocks === 'string') {
        try {
          parsedBlocks = JSON.parse(parsedBlocks);
        } catch {
          parsedBlocks = [];
        }
      }

      setProject(
        project.id,
        project.name,
        project.status ?? 'draft',
        Array.isArray(parsedBlocks) ? parsedBlocks : []
      );
    },
    [setProject]
  );

  /**
   * Create a brand-new project on the backend, then navigate to its editor route.
   * @param {string} name
   */
  const createNewProject = useCallback(
    async (name) => {
      const project = await createProject(name);
      navigate(`/editor/${project.id}`);
    },
    [navigate]
  );

  // ─── Return everything ───────────────────────────────────────────────────────
  return {
    // State
    projectId,
    projectName,
    projectStatus,
    blocks,
    selectedBlockId,
    viewport,
    isDirty,
    isSaving,
    lastSaved,
    history,
    historyIndex,
    maxHistory,

    // Sync actions
    setProject,
    setProjectName,
    addBlock,
    removeBlock,
    updateBlock,
    reorderBlocks,
    selectBlock,
    deselectBlock,
    setViewport,
    setIsDirty,
    setIsSaving,
    setLastSaved,
    undo,
    redo,

    // Async actions
    saveProject,
    loadProject,
    createNewProject,
  };
}

export default useEditor;
