import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store';
import { generateRoof } from '../../engine/roof/roofGenerator';
import type { Point3D } from '../../types';

const ROOF_MATERIAL_COLORS: Record<string, string> = {
  shingle: '#6d4c41',
  tile: '#bf360c',
  metal: '#78909c',
  slate: '#455a64',
  'flat-membrane': '#9e9e9e',
};

export function RoofMesh() {
  const floors = useStore((s) => s.floors);
  const roofType = useStore((s) => s.roofType);
  const pitchAngle = useStore((s) => s.pitchAngle);
  const overhang = useStore((s) => s.overhang);
  const ridgeDirection = useStore((s) => s.ridgeDirection);
  const roofMaterial = useStore((s) => s.roofMaterial);
  const lowerPitchAngle = useStore((s) => s.lowerPitchAngle);
  const mansardBreakRatio = useStore((s) => s.mansardBreakRatio);

  const geometry = useMemo(() => {
    if (floors.length === 0) return null;

    // Use the highest floor as the top floor
    const sortedFloors = [...floors].sort((a, b) => b.level - a.level);
    const topFloor = sortedFloors[0];

    if (topFloor.walls.length === 0) return null;

    const roofData = generateRoof(
      topFloor,
      roofType,
      pitchAngle,
      overhang,
      ridgeDirection,
      lowerPitchAngle,
      mansardBreakRatio
    );

    if (!roofData || roofData.faces.length === 0) return null;

    // Build buffer geometry from faces
    const vertices: number[] = [];
    const indices: number[] = [];
    let vertexOffset = 0;

    for (const face of roofData.faces) {
      if (face.length < 3) continue;

      for (const v of face) {
        vertices.push(v.x, v.y, v.z);
      }

      // Triangulate the face (fan triangulation)
      for (let i = 1; i < face.length - 1; i++) {
        indices.push(vertexOffset, vertexOffset + i, vertexOffset + i + 1);
      }

      vertexOffset += face.length;
    }

    if (vertices.length === 0) return null;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return geo;
  }, [floors, roofType, pitchAngle, overhang, ridgeDirection, lowerPitchAngle, mansardBreakRatio]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={ROOF_MATERIAL_COLORS[roofMaterial] || '#6d4c41'}
        roughness={0.9}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
