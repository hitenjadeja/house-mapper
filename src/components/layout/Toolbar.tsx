import { useStore } from '../../store';
import type { ToolMode, ViewMode } from '../../types';

const tools: { mode: ToolMode; label: string; shortcut: string }[] = [
  { mode: 'select', label: 'Select', shortcut: 'V' },
  { mode: 'draw-wall', label: 'Wall', shortcut: 'W' },
  { mode: 'place-door', label: 'Door', shortcut: 'D' },
  { mode: 'place-window', label: 'Window', shortcut: 'N' },
  { mode: 'draw-lot', label: 'Lot', shortcut: 'L' },
  { mode: 'measure', label: 'Measure', shortcut: 'M' },
];

export function Toolbar() {
  const activeTool = useStore((s) => s.activeTool);
  const setActiveTool = useStore((s) => s.setActiveTool);
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useStore((s) => s.toggleSnapToGrid);
  const showMeasurements = useStore((s) => s.showMeasurements);
  const toggleMeasurements = useStore((s) => s.toggleMeasurements);

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-2">
      <div className="flex items-center gap-1 border-r border-gray-200 pr-3">
        {tools.map((tool) => (
          <button
            key={tool.mode}
            onClick={() => setActiveTool(tool.mode)}
            className={`px-3 py-1.5 text-sm rounded transition-colors ${
              activeTool === tool.mode
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title={`${tool.label} (${tool.shortcut})`}
          >
            {tool.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 border-r border-gray-200 pr-3">
        {(['2d', '3d'] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-3 py-1.5 text-sm rounded font-medium transition-colors ${
              viewMode === mode
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {mode.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={snapToGrid}
            onChange={toggleSnapToGrid}
            className="rounded"
          />
          Snap
        </label>
        <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showMeasurements}
            onChange={toggleMeasurements}
            className="rounded"
          />
          Dims
        </label>
      </div>

      <div className="ml-auto text-sm font-medium text-gray-500">
        House Mapper
      </div>
    </div>
  );
}
