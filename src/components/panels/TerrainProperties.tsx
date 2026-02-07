import { useStore } from '../../store';
import { formatArea } from '../../utils/units';

const terrainMaterials = ['grass', 'dirt', 'concrete', 'gravel'] as const;

export function TerrainProperties() {
  const lotVertices = useStore((s) => s.lotVertices);
  const terrainMaterial = useStore((s) => s.terrainMaterial);
  const setTerrainMaterial = useStore((s) => s.setTerrainMaterial);
  const clearLot = useStore((s) => s.clearLot);
  const getLotArea = useStore((s) => s.getLotArea);
  const unitSystem = useStore((s) => s.unitSystem);

  const area = getLotArea();

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Terrain & Lot</h3>

      <div>
        <label className="text-xs text-gray-500">Lot Vertices</label>
        <p className="text-sm text-gray-700">{lotVertices.length} points</p>
      </div>

      {area > 0 && (
        <div>
          <label className="text-xs text-gray-500">Lot Area</label>
          <p className="text-sm font-mono text-gray-700">{formatArea(area, unitSystem)}</p>
        </div>
      )}

      <div>
        <label className="text-xs text-gray-500 block mb-1">Ground Material</label>
        <select
          value={terrainMaterial}
          onChange={(e) =>
            setTerrainMaterial(e.target.value as typeof terrainMaterial)
          }
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        >
          {terrainMaterials.map((m) => (
            <option key={m} value={m}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {lotVertices.length > 0 && (
        <button
          onClick={clearLot}
          className="w-full px-3 py-1.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100"
        >
          Clear Lot
        </button>
      )}

      <p className="text-xs text-gray-400">
        Use the Lot tool (L) to draw the property boundary in 2D view.
      </p>
    </div>
  );
}
