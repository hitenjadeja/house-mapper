import { useMemo } from 'react';
import { useStore } from '../../store';
import { Floor3D } from './Floor3D';
import { computeAllElevations } from '../../engine/extrusion/buildingAssembler';

export function Building3D() {
  const floors = useStore((s) => s.floors);

  const elevations = useMemo(() => computeAllElevations(floors), [floors]);

  return (
    <group>
      {floors.map((floor) => (
        <Floor3D
          key={floor.id}
          floor={floor}
          elevation={elevations.get(floor.id) ?? 0}
        />
      ))}
    </group>
  );
}
