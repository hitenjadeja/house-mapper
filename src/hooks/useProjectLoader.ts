import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { loadFromLocalStorage } from '../utils/serialization';

export function useProjectLoader() {
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    const data = loadFromLocalStorage();
    if (!data) return;

    const state = useStore.getState();

    // Restore project metadata
    if (data.metadata) {
      state.setProjectName(data.metadata.name || 'My House');
      state.setUnitSystem(data.metadata.unitSystem || 'metric');
    }

    // Restore building (replace floors)
    if (data.building?.floors?.length > 0) {
      // Use immer-powered set to replace all floor data
      useStore.setState((s) => {
        s.floors = data.building.floors;
        s.activeFloorId = data.building.activeFloorId || data.building.floors[0].id;
      });
    }

    // Restore roof
    if (data.roof) {
      state.setRoofType(data.roof.type || 'gable');
      state.setPitchAngle(data.roof.pitchAngle ?? 30);
      state.setOverhang(data.roof.overhang ?? 0.3);
      state.setRidgeDirection(data.roof.ridgeDirection || 'east-west');
      state.setRoofMaterial(data.roof.material || 'shingle');
      if (data.roof.lowerPitchAngle) state.setLowerPitchAngle(data.roof.lowerPitchAngle);
      if (data.roof.mansardBreakRatio) state.setMansardBreakRatio(data.roof.mansardBreakRatio);
    }

    // Restore terrain
    if (data.terrain?.lotShape?.vertices) {
      const vertices = data.terrain.lotShape.vertices.map((v) => v.position);
      state.setLotVertices(vertices);
    }
    if (data.terrain?.material) {
      state.setTerrainMaterial(data.terrain.material);
    }
  }, []);
}
