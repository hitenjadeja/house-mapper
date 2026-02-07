import { useEffect } from 'react';
import { useStore } from '../store';

export function useKeyboardShortcuts() {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't handle if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      const state = useStore.getState();

      switch (e.key.toLowerCase()) {
        case 'v':
          state.setActiveTool('select');
          break;
        case 'w':
          state.setActiveTool('draw-wall');
          break;
        case 'd':
          state.setActiveTool('place-door');
          break;
        case 'n':
          state.setActiveTool('place-window');
          break;
        case 'l':
          state.setActiveTool('draw-lot');
          break;
        case 'm':
          state.setActiveTool('measure');
          break;
        case 'escape':
          state.clearSelection();
          state.setIsDrawing(false);
          state.setDrawingStartPoint(null);
          break;
        case 'delete':
        case 'backspace':
          if (state.selection.entityId) {
            if (state.selection.type === 'wall') {
              state.removeWall(state.selection.entityId);
              state.clearSelection();
            } else if (state.selection.type === 'opening') {
              state.removeOpening(state.selection.entityId);
              state.clearSelection();
            }
          }
          break;
        case '2':
          if (!e.ctrlKey && !e.metaKey) state.setViewMode('2d');
          break;
        case '3':
          if (!e.ctrlKey && !e.metaKey) state.setViewMode('3d');
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
