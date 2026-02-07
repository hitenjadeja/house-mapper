import { useMemo } from 'react';
import type { Wall, Opening } from '../../types';
import { extrudeWall } from '../../engine/extrusion/wallExtruder';
import { computeOpeningCutout } from '../../engine/extrusion/csgOperations';

interface Wall3DProps {
  wall: Wall;
  elevation: number;
  openings: Opening[];
}

const WALL_MATERIAL_COLORS: Record<string, string> = {
  drywall: '#f5f0eb',
  brick: '#c4634a',
  concrete: '#b0b0b0',
  wood: '#deb887',
  glass: '#87ceeb',
};

export function Wall3D({ wall, elevation, openings }: Wall3DProps) {
  const params = useMemo(() => extrudeWall(wall, elevation), [wall, elevation]);

  const wallOpenings = openings.filter((o) => o.wallId === wall.id);
  const cutouts = useMemo(
    () =>
      wallOpenings.map((opening) =>
        computeOpeningCutout(opening, params.length, wall.height, wall.thickness)
      ),
    [wallOpenings, params.length, wall.height, wall.thickness]
  );

  const color = WALL_MATERIAL_COLORS[wall.material] || '#f5f0eb';

  if (wallOpenings.length === 0) {
    // Simple wall with no openings
    return (
      <mesh position={params.position} rotation={params.rotation}>
        <boxGeometry args={params.dimensions} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    );
  }

  // Wall with CSG cutouts for openings
  return (
    <group position={params.position} rotation={params.rotation}>
      <WallWithCutouts
        dimensions={params.dimensions}
        cutouts={cutouts}
        openings={wallOpenings}
        color={color}
      />
    </group>
  );
}

interface WallWithCutoutsProps {
  dimensions: [number, number, number];
  cutouts: { position: [number, number, number]; dimensions: [number, number, number] }[];
  openings: Opening[];
  color: string;
}

function WallWithCutouts({ dimensions, cutouts, openings, color }: WallWithCutoutsProps) {
  return (
    <group>
      {/* Base wall */}
      <mesh>
        <boxGeometry args={dimensions} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>

      {/* Cutout overlays (visual openings) */}
      {cutouts.map((cutout, i) => (
        <group key={i}>
          {/* Opening hole - rendered as a colored inset */}
          <mesh position={cutout.position}>
            <boxGeometry args={cutout.dimensions} />
            <meshStandardMaterial
              color={openings[i]?.type === 'window' ? '#a8d8ea' : '#5d4e37'}
              transparent
              opacity={openings[i]?.type === 'window' ? 0.3 : 0.8}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
