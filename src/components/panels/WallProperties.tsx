import { useStore } from '../../store';
import type { WallMaterial } from '../../types';
import { distance } from '../../engine/geometry/point';
import { formatLength } from '../../utils/units';

const wallMaterials: WallMaterial[] = ['drywall', 'brick', 'concrete', 'wood', 'glass'];

export function WallProperties() {
  const selection = useStore((s) => s.selection);
  const floors = useStore((s) => s.floors);
  const updateWall = useStore((s) => s.updateWall);
  const unitSystem = useStore((s) => s.unitSystem);

  if (selection.type !== 'wall' || !selection.entityId) return null;

  let wall = null;
  for (const floor of floors) {
    wall = floor.walls.find((w) => w.id === selection.entityId);
    if (wall) break;
  }
  if (!wall) return null;

  const length = distance(wall.start, wall.end);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Wall Properties</h3>

      <div>
        <label className="text-xs text-gray-500">Length</label>
        <p className="text-sm font-mono text-gray-700">{formatLength(length, unitSystem)}</p>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Thickness (m)</label>
        <input
          type="range"
          min={0.05}
          max={0.5}
          step={0.01}
          value={wall.thickness}
          onChange={(e) => updateWall(wall!.id, { thickness: parseFloat(e.target.value) })}
          className="w-full"
        />
        <span className="text-xs text-gray-600">{wall.thickness.toFixed(2)} m</span>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Height (m)</label>
        <input
          type="range"
          min={2.0}
          max={5.0}
          step={0.1}
          value={wall.height}
          onChange={(e) => updateWall(wall!.id, { height: parseFloat(e.target.value) })}
          className="w-full"
        />
        <span className="text-xs text-gray-600">{wall.height.toFixed(1)} m</span>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Material</label>
        <select
          value={wall.material}
          onChange={(e) => updateWall(wall!.id, { material: e.target.value as WallMaterial })}
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        >
          {wallMaterials.map((m) => (
            <option key={m} value={m}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
