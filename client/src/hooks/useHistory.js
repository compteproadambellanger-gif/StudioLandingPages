import { useEffect } from 'react';
import useEditorStore from '../store/editorStore';

/**
 * useHistory
 *
 * Exposes undo/redo capability and wires up global keyboard shortcuts:
 *   Ctrl+Z           → undo
 *   Ctrl+Y           → redo
 *   Ctrl+Shift+Z     → redo
 *
 * Returns:
 *   canUndo {boolean}  – true when there is a previous history entry
 *   canRedo {boolean}  – true when there is a future history entry
 *   undo    {Function}
 *   redo    {Function}
 */
function useHistory() {
  const history = useEditorStore((s) => s.history);
  const historyIndex = useEditorStore((s) => s.historyIndex);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  useEffect(() => {
    function handleKeyDown(event) {
      const { key, ctrlKey, metaKey, shiftKey } = event;

      // Support both Ctrl (Windows/Linux) and Meta/Cmd (macOS)
      const modifier = ctrlKey || metaKey;
      if (!modifier) return;

      if (key === 'z' || key === 'Z') {
        if (shiftKey) {
          // Ctrl+Shift+Z → redo
          event.preventDefault();
          redo();
        } else {
          // Ctrl+Z → undo
          event.preventDefault();
          undo();
        }
        return;
      }

      if (key === 'y' || key === 'Y') {
        // Ctrl+Y → redo
        event.preventDefault();
        redo();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo]);

  return { canUndo, canRedo, undo, redo };
}

export default useHistory;
