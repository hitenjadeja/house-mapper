import { useStore } from '../../store';

export function StatusBar() {
  const activeTool = useStore((s) => s.activeTool);
  const viewMode = useStore((s) => s.viewMode);
  const selection = useStore((s) => s.selection);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const cursorPosition = useStore((s) => s.cursorPosition);

  return (
    <div className="bg-white border-t border-gray-200 px-4 py-1 flex items-center gap-4 text-xs text-gray-500">
      <span>
        Tool: <span className="font-medium text-gray-700">{activeTool}</span>
      </span>
      <span>
        View: <span className="font-medium text-gray-700">{viewMode.toUpperCase()}</span>
      </span>
      <span>
        Snap: <span className="font-medium text-gray-700">{snapToGrid ? 'On' : 'Off'}</span>
      </span>
      {selection.entityId && (
        <span>
          Selected: <span className="font-medium text-gray-700">{selection.type}</span>
        </span>
      )}
      <span className="ml-auto text-gray-400">
        x: {cursorPosition?.x.toFixed(2) ?? '0.00'}, y: {cursorPosition?.y.toFixed(2) ?? '0.00'}
      </span>
    </div>
  );
}
