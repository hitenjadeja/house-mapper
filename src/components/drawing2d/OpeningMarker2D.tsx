import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { Opening, Wall } from '../../types';
import { useStore } from '../../store';
import { subtract, scale, add, normalize, perpendicular } from '../../engine/geometry/point';
import { OPENING_DOOR_COLOR, OPENING_WINDOW_COLOR } from '../../utils/colors';

interface OpeningMarker2DProps {
  opening: Opening;
  wall: Wall;
}

export function OpeningMarker2D({ opening, wall }: OpeningMarker2DProps) {
  const selection = useStore((s) => s.selection);
  const setSelection = useStore((s) => s.setSelection);
  const activeTool = useStore((s) => s.activeTool);

  const isSelected = selection.entityId === opening.id;
  const isDoor = opening.type === 'door';
  const color = isDoor ? OPENING_DOOR_COLOR : OPENING_WINDOW_COLOR;

  const markerData = useMemo(() => {
    const wallDir = subtract(wall.end, wall.start);
    const wallLen = Math.sqrt(wallDir.x * wallDir.x + wallDir.y * wallDir.y);
    if (wallLen === 0) return null;

    const dir = normalize(wallDir);
    const perp = perpendicular(dir);
    const center = add(wall.start, scale(wallDir, opening.positionOnWall));
    const halfWidth = opening.width / 2;

    const left = add(center, scale(dir, -halfWidth));
    const right = add(center, scale(dir, halfWidth));

    // Wall break points
    const breakOffset = scale(perp, wall.thickness * 0.6);
    const leftInner = add(left, breakOffset);
    const leftOuter = subtract(left, breakOffset);
    const rightInner = add(right, breakOffset);
    const rightOuter = subtract(right, breakOffset);

    return { center, left, right, leftInner, leftOuter, rightInner, rightOuter, dir, perp };
  }, [opening, wall]);

  if (!markerData) return null;

  const y = 0.025;

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        if (activeTool === 'select') {
          setSelection({ type: 'opening', entityId: opening.id });
        }
      }}
    >
      {isDoor ? (
        <>
          {/* Door: gap in wall + swing arc */}
          <Line
            points={[
              [markerData.left.x, y, markerData.left.y],
              [markerData.leftInner.x, y, markerData.leftInner.y],
            ]}
            color={color}
            lineWidth={isSelected ? 3 : 2}
          />
          <Line
            points={[
              [markerData.left.x, y, markerData.left.y],
              [markerData.right.x, y, markerData.right.y],
            ]}
            color={color}
            lineWidth={isSelected ? 3 : 2}
          />
        </>
      ) : (
        <>
          {/* Window: double line */}
          <Line
            points={[
              [markerData.leftInner.x, y, markerData.leftInner.y],
              [markerData.rightInner.x, y, markerData.rightInner.y],
            ]}
            color={color}
            lineWidth={isSelected ? 3 : 2}
          />
          <Line
            points={[
              [markerData.leftOuter.x, y, markerData.leftOuter.y],
              [markerData.rightOuter.x, y, markerData.rightOuter.y],
            ]}
            color={color}
            lineWidth={isSelected ? 3 : 2}
          />
        </>
      )}
    </group>
  );
}
