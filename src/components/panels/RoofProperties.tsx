import { useStore } from '../../store';
import type { RoofType, RidgeDirection, RoofMaterial } from '../../types';

const roofTypes: { type: RoofType; label: string }[] = [
  { type: 'flat', label: 'Flat' },
  { type: 'gable', label: 'Gable' },
  { type: 'hip', label: 'Hip' },
  { type: 'shed', label: 'Shed' },
  { type: 'mansard', label: 'Mansard' },
];

const ridgeDirections: { dir: RidgeDirection; label: string }[] = [
  { dir: 'east-west', label: 'East-West' },
  { dir: 'north-south', label: 'North-South' },
];

const roofMaterials: { mat: RoofMaterial; label: string }[] = [
  { mat: 'shingle', label: 'Shingle' },
  { mat: 'tile', label: 'Tile' },
  { mat: 'metal', label: 'Metal' },
  { mat: 'slate', label: 'Slate' },
  { mat: 'flat-membrane', label: 'Flat Membrane' },
];

export function RoofProperties() {
  const roofType = useStore((s) => s.roofType);
  const setRoofType = useStore((s) => s.setRoofType);
  const pitchAngle = useStore((s) => s.pitchAngle);
  const setPitchAngle = useStore((s) => s.setPitchAngle);
  const overhang = useStore((s) => s.overhang);
  const setOverhang = useStore((s) => s.setOverhang);
  const ridgeDirection = useStore((s) => s.ridgeDirection);
  const setRidgeDirection = useStore((s) => s.setRidgeDirection);
  const roofMaterial = useStore((s) => s.roofMaterial);
  const setRoofMaterial = useStore((s) => s.setRoofMaterial);
  const lowerPitchAngle = useStore((s) => s.lowerPitchAngle);
  const setLowerPitchAngle = useStore((s) => s.setLowerPitchAngle);
  const mansardBreakRatio = useStore((s) => s.mansardBreakRatio);
  const setMansardBreakRatio = useStore((s) => s.setMansardBreakRatio);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Roof Configuration</h3>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Type</label>
        <div className="flex flex-wrap gap-1">
          {roofTypes.map((rt) => (
            <button
              key={rt.type}
              onClick={() => setRoofType(rt.type)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                roofType === rt.type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {rt.label}
            </button>
          ))}
        </div>
      </div>

      {roofType !== 'flat' && (
        <div>
          <label className="text-xs text-gray-500 block mb-1">
            Pitch Angle ({pitchAngle})
          </label>
          <input
            type="range"
            min={5}
            max={60}
            step={1}
            value={pitchAngle}
            onChange={(e) => setPitchAngle(parseInt(e.target.value))}
            className="w-full"
          />
        </div>
      )}

      <div>
        <label className="text-xs text-gray-500 block mb-1">
          Overhang ({overhang.toFixed(2)} m)
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={overhang}
          onChange={(e) => setOverhang(parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      {(roofType === 'gable' || roofType === 'shed') && (
        <div>
          <label className="text-xs text-gray-500 block mb-1">Ridge Direction</label>
          <div className="flex gap-1">
            {ridgeDirections.map((rd) => (
              <button
                key={rd.dir}
                onClick={() => setRidgeDirection(rd.dir)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  ridgeDirection === rd.dir
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {rd.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {roofType === 'mansard' && (
        <>
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Lower Pitch ({lowerPitchAngle})
            </label>
            <input
              type="range"
              min={45}
              max={85}
              step={1}
              value={lowerPitchAngle}
              onChange={(e) => setLowerPitchAngle(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Break Ratio ({(mansardBreakRatio * 100).toFixed(0)}%)
            </label>
            <input
              type="range"
              min={0.3}
              max={0.8}
              step={0.05}
              value={mansardBreakRatio}
              onChange={(e) => setMansardBreakRatio(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </>
      )}

      <div>
        <label className="text-xs text-gray-500 block mb-1">Material</label>
        <select
          value={roofMaterial}
          onChange={(e) => setRoofMaterial(e.target.value as RoofMaterial)}
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        >
          {roofMaterials.map((rm) => (
            <option key={rm.mat} value={rm.mat}>
              {rm.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
