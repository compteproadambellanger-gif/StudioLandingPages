import { useEffect } from 'react';
import useEditorStore from '../store/editorStore';

/**
 * useKeyboardShortcuts
 *
 * Registers global keyboard shortcuts for the editor:
 *   Ctrl+Z  / Cmd+Z           → undo
 *   Ctrl+Y  / Cmd+Y           → redo
 *   Ctrl+Shift+Z / Cmd+Shift+Z → redo
 *   Ctrl+S  / Cmd+S           → saveProject (prevents browser save dialog)
 *
 * @param {{ saveProject: () => Promise<void> }} options
 */
function useKeyboardShortcuts({ saveProject }) {
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  useEffect(() => {
    function handleKeyDown(event) {
      const { key, ctrlKey, metaKey, shiftKey } = event;

      // Support both Ctrl (Windows/Linux) and Meta/Cmd (macOS)
      const modifier = ctrlKey || metaKey;
      if (!modifier) return;

      if (key === 'z' || key === 'Z') {
        if (shiftKey) {
          // Ctrl+Shift+Z / Cmd+Shift+Z → redo
          event.preventDefault();
          redo();
        } else {
          // Ctrl+Z / Cmd+Z → undo
          event.preventDefault();
          undo();
        }
        return;
      }

      if (key === 'y' || key === 'Y') {
        // Ctrl+Y / Cmd+Y → redo
        event.preventDefault();
        redo();
        return;
      }

      if (key === 's' || key === 'S') {
        // Ctrl+S / Cmd+S → save
        event.preventDefault();
        if (saveProject) {
          saveProject().catch((err) => {
            console.warn('Keyboard save failed:', err);
          });
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo, saveProject]);
}

export default useKeyboardShortcuts;
