import { useStore } from '../../store';
import type { DoorStyle, WindowStyle } from '../../types';

const doorStyles: DoorStyle[] = ['single', 'double', 'sliding', 'french', 'pocket'];
const windowStyles: WindowStyle[] = ['single-hung', 'double-hung', 'casement', 'fixed', 'sliding'];

export function OpeningProperties() {
  const selection = useStore((s) => s.selection);
  const floors = useStore((s) => s.floors);
  const updateOpening = useStore((s) => s.updateOpening);

  if (selection.type !== 'opening' || !selection.entityId) return null;

  let opening = null;
  for (const floor of floors) {
    opening = floor.openings.find((o) => o.id === selection.entityId);
    if (opening) break;
  }
  if (!opening) return null;

  const isDoor = opening.type === 'door';

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">
        {isDoor ? 'Door' : 'Window'} Properties
      </h3>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Width (m)</label>
        <input
          type="range"
          min={0.3}
          max={3.0}
          step={0.05}
          value={opening.width}
          onChange={(e) => updateOpening(opening!.id, { width: parseFloat(e.target.value) })}
          className="w-full"
        />
        <span className="text-xs text-gray-600">{opening.width.toFixed(2)} m</span>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Height (m)</label>
        <input
          type="range"
          min={0.5}
          max={3.0}
          step={0.05}
          value={opening.height}
          onChange={(e) => updateOpening(opening!.id, { height: parseFloat(e.target.value) })}
          className="w-full"
        />
        <span className="text-xs text-gray-600">{opening.height.toFixed(2)} m</span>
      </div>

      {!isDoor && (
        <div>
          <label className="text-xs text-gray-500 block mb-1">Sill Height (m)</label>
          <input
            type="range"
            min={0.3}
            max={1.5}
            step={0.05}
            value={opening.sillHeight}
            onChange={(e) =>
              updateOpening(opening!.id, { sillHeight: parseFloat(e.target.value) })
            }
            className="w-full"
          />
          <span className="text-xs text-gray-600">{opening.sillHeight.toFixed(2)} m</span>
        </div>
      )}

      <div>
        <label className="text-xs text-gray-500 block mb-1">Style</label>
        <select
          value={opening.style}
          onChange={(e) =>
            updateOpening(opening!.id, {
              style: e.target.value as DoorStyle | WindowStyle,
            })
          }
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        >
          {(isDoor ? doorStyles : windowStyles).map((s) => (
            <option key={s} value={s}>
              {s
                .split('-')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Position on Wall</label>
        <input
          type="range"
          min={0.1}
          max={0.9}
          step={0.01}
          value={opening.positionOnWall}
          onChange={(e) =>
            updateOpening(opening!.id, { positionOnWall: parseFloat(e.target.value) })
          }
          className="w-full"
        />
        <span className="text-xs text-gray-600">
          {(opening.positionOnWall * 100).toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
