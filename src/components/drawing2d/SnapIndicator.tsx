import type { Point2D } from '../../types';
import { SNAP_INDICATOR_COLOR } from '../../utils/colors';

interface SnapIndicatorProps {
  position: Point2D;
  type: string;
}

export function SnapIndicator({ position, type }: SnapIndicatorProps) {
  return (
    <group position={[position.x, 0.03, position.y]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Outer ring */}
      <mesh>
        <ringGeometry args={[0.12, 0.16, 16]} />
        <meshBasicMaterial color={SNAP_INDICATOR_COLOR} transparent opacity={0.8} />
      </mesh>
      {/* Inner dot for endpoint snaps */}
      {type === 'endpoint' && (
        <mesh>
          <circleGeometry args={[0.06, 12]} />
          <meshBasicMaterial color={SNAP_INDICATOR_COLOR} transparent opacity={0.6} />
        </mesh>
      )}
      {/* Cross for midpoint snaps */}
      {type === 'midpoint' && (
        <>
          <mesh>
            <planeGeometry args={[0.2, 0.03]} />
            <meshBasicMaterial color={SNAP_INDICATOR_COLOR} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <planeGeometry args={[0.2, 0.03]} />
            <meshBasicMaterial color={SNAP_INDICATOR_COLOR} />
          </mesh>
        </>
      )}
    </group>
  );
}
