import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { saveToLocalStorage } from '../utils/serialization';
import { getSchemaVersion } from '../utils/serialization';
import { AUTOSAVE_DEBOUNCE_MS } from '../utils/constants';
import type { ProjectData } from '../types';

export function useAutoSave() {
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const lotVertices = useStore((s) => s.lotVertices);
  const terrainMaterial = useStore((s) => s.terrainMaterial);
  const roofType = useStore((s) => s.roofType);
  const pitchAngle = useStore((s) => s.pitchAngle);
  const overhang = useStore((s) => s.overhang);
  const ridgeDirection = useStore((s) => s.ridgeDirection);
  const roofMaterial = useStore((s) => s.roofMaterial);
  const lowerPitchAngle = useStore((s) => s.lowerPitchAngle);
  const mansardBreakRatio = useStore((s) => s.mansardBreakRatio);
  const projectName = useStore((s) => s.projectName);
  const unitSystem = useStore((s) => s.unitSystem);
  const createdAt = useStore((s) => s.createdAt);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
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
          floors: floors.map((f) => ({ ...f })),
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
      saveToLocalStorage(data);
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    floors, activeFloorId, lotVertices, terrainMaterial,
    roofType, pitchAngle, overhang, ridgeDirection, roofMaterial,
    lowerPitchAngle, mansardBreakRatio, projectName, unitSystem, createdAt,
  ]);
}
