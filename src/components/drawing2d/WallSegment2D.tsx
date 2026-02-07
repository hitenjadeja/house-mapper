import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { Wall } from '../../types';
import { useStore } from '../../store';
import { WALL_COLOR, WALL_HOVER_COLOR, WALL_SELECTED_COLOR } from '../../utils/colors';

interface WallSegment2DProps {
  wall: Wall;
}

export function WallSegment2D({ wall }: WallSegment2DProps) {
  const selection = useStore((s) => s.selection);
  const hoveredEntityId = useStore((s) => s.hoveredEntityId);
  const setSelection = useStore((s) => s.setSelection);
  const setHoveredEntityId = useStore((s) => s.setHoveredEntityId);
  const activeTool = useStore((s) => s.activeTool);

  const isSelected = selection.entityId === wall.id;
  const isHovered = hoveredEntityId === wall.id;

  const color = isSelected ? WALL_SELECTED_COLOR : isHovered ? WALL_HOVER_COLOR : WALL_COLOR;

  const points = useMemo(
    () =>
      [
        [wall.start.x, 0.01, wall.start.y],
        [wall.end.x, 0.01, wall.end.y],
      ] as [number, number, number][],
    [wall.start.x, wall.start.y, wall.end.x, wall.end.y]
  );

  // Compute wall center and angle for a box-based hitbox
  const wallParams = useMemo(() => {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return null;
    const cx = (wall.start.x + wall.end.x) / 2;
    const cz = (wall.start.y + wall.end.y) / 2;
    const angle = Math.atan2(dy, dx);
    return { cx, cz, len, angle };
  }, [wall]);

  const handleClick = () => {
    if (activeTool === 'select') {
      setSelection({ type: 'wall', entityId: wall.id });
    }
  };

  return (
    <group>
      {/* Clickable wall hitbox using box geometry for reliable raycasting */}
      {wallParams && (
        <mesh
          position={[wallParams.cx, 0.005, wallParams.cz]}
          rotation={[0, -wallParams.angle, 0]}
          onClick={handleClick}
          onPointerEnter={() => activeTool === 'select' && setHoveredEntityId(wall.id)}
          onPointerLeave={() => activeTool === 'select' && setHoveredEntityId(null)}
        >
          <boxGeometry args={[wallParams.len, 0.01, Math.max(wall.thickness, 0.1)]} />
          <meshBasicMaterial color={color} transparent opacity={0.7} />
        </mesh>
      )}

      {/* Center line */}
      <Line points={points} color={color} lineWidth={isSelected ? 3 : 2} />

      {/* Endpoint dots */}
      <mesh position={[wall.start.x, 0.02, wall.start.y]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.06, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[wall.end.x, 0.02, wall.end.y]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.06, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}
