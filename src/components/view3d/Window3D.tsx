import type { Opening, Wall } from '../../types';
import { computeOpeningCutout } from '../../engine/extrusion/csgOperations';
import { extrudeWall } from '../../engine/extrusion/wallExtruder';

interface Window3DProps {
  opening: Opening;
  wall: Wall;
  elevation: number;
}

export function Window3D({ opening, wall, elevation }: Window3DProps) {
  const wallParams = extrudeWall(wall, elevation);
  const cutout = computeOpeningCutout(opening, wallParams.length, wall.height, wall.thickness);

  return (
    <group position={wallParams.position} rotation={wallParams.rotation}>
      {/* Window frame */}
      <mesh position={cutout.position}>
        <boxGeometry args={[opening.width + 0.06, opening.height + 0.06, wall.thickness * 0.3]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      {/* Glass pane */}
      <mesh position={cutout.position}>
        <boxGeometry args={[opening.width - 0.04, opening.height - 0.04, 0.01]} />
        <meshStandardMaterial
          color="#87ceeb"
          transparent
          opacity={0.4}
          roughness={0.1}
          metalness={0.1}
        />
      </mesh>
      {/* Horizontal divider */}
      <mesh position={[cutout.position[0], cutout.position[1], cutout.position[2]]}>
        <boxGeometry args={[opening.width, 0.03, wall.thickness * 0.3]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
    </group>
  );
}
