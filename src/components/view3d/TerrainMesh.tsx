import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store';
import { createLotGeometry } from '../../engine/terrain/lotGenerator';

const TERRAIN_COLORS: Record<string, string> = {
  grass: '#7cb342',
  dirt: '#a1887f',
  concrete: '#bdbdbd',
  gravel: '#9e9e9e',
};

export function TerrainMesh() {
  const lotVertices = useStore((s) => s.lotVertices);
  const terrainMaterial = useStore((s) => s.terrainMaterial);

  const lotPoints = lotVertices.map((v) => v.position);

  const geometry = useMemo(() => {
    if (lotPoints.length < 3) return null;
    return createLotGeometry(lotPoints);
  }, [lotPoints]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} position={[0, -0.005, 0]}>
      <meshStandardMaterial
        color={TERRAIN_COLORS[terrainMaterial] || '#7cb342'}
        roughness={1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
