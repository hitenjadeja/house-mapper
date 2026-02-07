import { useCallback, useRef } from 'react';
import { useStore } from '../../store';
import { loadFromLocalStorage, exportToFile, getSchemaVersion } from '../../utils/serialization';
import type { UnitSystem, ProjectData } from '../../types';

export function ProjectProperties() {
  const projectName = useStore((s) => s.projectName);
  const setProjectName = useStore((s) => s.setProjectName);
  const unitSystem = useStore((s) => s.unitSystem);
  const setUnitSystem = useStore((s) => s.setUnitSystem);
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const createdAt = useStore((s) => s.createdAt);
  const roofType = useStore((s) => s.roofType);
  const pitchAngle = useStore((s) => s.pitchAngle);
  const overhang = useStore((s) => s.overhang);
  const ridgeDirection = useStore((s) => s.ridgeDirection);
  const roofMaterial = useStore((s) => s.roofMaterial);
  const lowerPitchAngle = useStore((s) => s.lowerPitchAngle);
  const mansardBreakRatio = useStore((s) => s.mansardBreakRatio);
  const lotVertices = useStore((s) => s.lotVertices);
  const terrainMaterial = useStore((s) => s.terrainMaterial);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback(() => {
    const data: ProjectData = {
      metadata: {
        name: projectName,
        createdAt,
        updatedAt: new Date().toISOString(),
        version: getSchemaVersion(),
        unitSystem,
      },
      building: {
        id: 'building-1',
        floors,
        activeFloorId,
      },
      roof: {
        id: 'roof-1',
        type: roofType,
        pitchAngle,
        overhang,
        ridgeDirection,
        roofMaterial,
        lowerPitchAngle,
        mansardBreakRatio,
        footprint: [],
        material: roofMaterial,
      },
      terrain: {
        lotShape: lotVertices.length >= 3
          ? { id: 'lot-1', vertices: lotVertices, area: 0 }
          : null,
        elevationPoints: [],
        showGrid: false,
        material: terrainMaterial,
      },
    };
    exportToFile(data);
  }, [
    projectName, createdAt, unitSystem, floors, activeFloorId,
    roofType, pitchAngle, overhang, ridgeDirection, roofMaterial,
    lowerPitchAngle, mansardBreakRatio, lotVertices, terrainMaterial,
  ]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as ProjectData;
        const state = useStore.getState();

        if (data.metadata) {
          state.setProjectName(data.metadata.name || 'My House');
          state.setUnitSystem(data.metadata.unitSystem || 'metric');
        }

        if (data.building?.floors?.length > 0) {
          useStore.setState((s) => {
            s.floors = data.building.floors;
            s.activeFloorId = data.building.activeFloorId || data.building.floors[0].id;
          });
        }

        if (data.roof) {
          state.setRoofType(data.roof.type || 'gable');
          state.setPitchAngle(data.roof.pitchAngle ?? 30);
          state.setOverhang(data.roof.overhang ?? 0.3);
          state.setRidgeDirection(data.roof.ridgeDirection || 'east-west');
          state.setRoofMaterial(data.roof.material || 'shingle');
        }

        if (data.terrain?.lotShape?.vertices) {
          state.setLotVertices(data.terrain.lotShape.vertices.map((v) => v.position));
        }
        if (data.terrain?.material) {
          state.setTerrainMaterial(data.terrain.material);
        }
      } catch (err) {
        console.error('Failed to import project:', err);
        alert('Failed to import project. Please check the file format.');
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const wallCount = floors.reduce((sum, f) => sum + f.walls.length, 0);
  const roomCount = floors.reduce((sum, f) => sum + f.rooms.length, 0);
  const openingCount = floors.reduce((sum, f) => sum + f.openings.length, 0);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Project Settings</h3>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Project Name</label>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        />
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Unit System</label>
        <div className="flex gap-1">
          {(['metric', 'imperial'] as UnitSystem[]).map((sys) => (
            <button
              key={sys}
              onClick={() => setUnitSystem(sys)}
              className={`px-3 py-1 text-xs rounded transition-colors ${
                unitSystem === sys
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {sys.charAt(0).toUpperCase() + sys.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-gray-500 space-y-0.5">
        <p>{floors.length} floor(s) / {wallCount} wall(s)</p>
        <p>{roomCount} room(s) / {openingCount} opening(s)</p>
        <p>{lotVertices.length} lot point(s)</p>
      </div>

      <div className="space-y-2 pt-2 border-t border-gray-200">
        <button
          onClick={handleExport}
          className="w-full px-3 py-1.5 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded hover:bg-blue-100"
        >
          Export to JSON
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full px-3 py-1.5 text-xs bg-gray-50 text-gray-600 border border-gray-200 rounded hover:bg-gray-100"
        >
          Import from JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
      </div>

      <p className="text-xs text-gray-400">
        Auto-saves to browser storage every 2 seconds.
      </p>
    </div>
  );
}
