import { Line } from '@react-three/drei';
import { useStore } from '../../store';
import { LOT_BOUNDARY_COLOR } from '../../utils/colors';

export function LotBoundary3D() {
  const lotVertices = useStore((s) => s.lotVertices);

  if (lotVertices.length < 3) return null;

  const positions = lotVertices.map((v) => v.position);

  return (
    <group>
      {/* Boundary line */}
      <Line
        points={[
          ...positions.map((p) => [p.x, 0.05, p.y] as [number, number, number]),
          [positions[0].x, 0.05, positions[0].y],
        ]}
        color={LOT_BOUNDARY_COLOR}
        lineWidth={2}
      />

      {/* Corner stakes */}
      {positions.map((p, i) => (
        <mesh key={i} position={[p.x, 0.25, p.y]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
          <meshStandardMaterial color={LOT_BOUNDARY_COLOR} />
        </mesh>
      ))}
    </group>
  );
}
