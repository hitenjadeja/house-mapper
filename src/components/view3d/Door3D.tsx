import type { Opening, Wall } from '../../types';
import { computeOpeningCutout } from '../../engine/extrusion/csgOperations';
import { extrudeWall } from '../../engine/extrusion/wallExtruder';

interface Door3DProps {
  opening: Opening;
  wall: Wall;
  elevation: number;
}

export function Door3D({ opening, wall, elevation }: Door3DProps) {
  const wallParams = extrudeWall(wall, elevation);
  const cutout = computeOpeningCutout(opening, wallParams.length, wall.height, wall.thickness);

  return (
    <group position={wallParams.position} rotation={wallParams.rotation}>
      {/* Door frame */}
      <mesh position={cutout.position}>
        <boxGeometry args={[opening.width + 0.06, opening.height + 0.03, wall.thickness + 0.01]} />
        <meshStandardMaterial color="#5d4037" roughness={0.6} />
      </mesh>
      {/* Door panel */}
      <mesh position={[cutout.position[0], cutout.position[1], cutout.position[2] + wall.thickness * 0.3]}>
        <boxGeometry args={[opening.width - 0.04, opening.height - 0.04, 0.04]} />
        <meshStandardMaterial color="#8d6e63" roughness={0.7} />
      </mesh>
    </group>
  );
}
