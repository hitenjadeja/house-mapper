import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import type { Wall } from '../../types';
import { distance } from '../../engine/geometry/point';
import { useStore } from '../../store';
import { formatLength } from '../../utils/units';

interface MeasurementLabelProps {
  wall: Wall;
}

export function MeasurementLabel({ wall }: MeasurementLabelProps) {
  const unitSystem = useStore((s) => s.unitSystem);

  const { center, length } = useMemo(() => {
    const cx = (wall.start.x + wall.end.x) / 2;
    const cy = (wall.start.y + wall.end.y) / 2;
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const len = distance(wall.start, wall.end);
    // Offset perpendicular to wall
    const nx = len > 0 ? -dy / len : 0;
    const ny = len > 0 ? dx / len : 0;
    const offset = 0.3;
    return {
      center: { x: cx + nx * offset, y: cy + ny * offset },
      length: len,
    };
  }, [wall]);

  if (length < 0.1) return null;

  return (
    <Html
      position={[center.x, 0.1, center.y]}
      center
      style={{ pointerEvents: 'none' }}
    >
      <div className="bg-white/90 px-1.5 py-0.5 rounded text-[10px] text-gray-600 font-mono whitespace-nowrap border border-gray-200">
        {formatLength(length, unitSystem)}
      </div>
    </Html>
  );
}
