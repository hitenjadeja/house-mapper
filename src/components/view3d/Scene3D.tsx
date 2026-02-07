import { Building3D } from './Building3D';
import { RoofMesh } from './RoofMesh';
import { TerrainMesh } from './TerrainMesh';
import { LotBoundary3D } from './LotBoundary3D';

export function Scene3D() {
  return (
    <group>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#c8d5b9" roughness={1} />
      </mesh>

      {/* Terrain / Lot */}
      <TerrainMesh />
      <LotBoundary3D />

      {/* Building */}
      <Building3D />

      {/* Roof */}
      <RoofMesh />
    </group>
  );
}
