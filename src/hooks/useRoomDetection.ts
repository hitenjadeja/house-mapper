import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { detectRooms } from '../engine/building/roomDetector';

export function useRoomDetection() {
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const setRooms = useStore((s) => s.setRooms);
  const prevWallsRef = useRef<string>('');

  useEffect(() => {
    const activeFloor = floors.find((f) => f.id === activeFloorId);
    if (!activeFloor) return;

    // Create a signature of the current walls to detect changes
    const wallSignature = JSON.stringify(
      activeFloor.walls.map((w) => ({
        s: [w.start.x, w.start.y],
        e: [w.end.x, w.end.y],
      }))
    );

    if (wallSignature === prevWallsRef.current) return;
    prevWallsRef.current = wallSignature;

    // Run room detection
    const rooms = detectRooms(activeFloor.walls, activeFloorId);
    setRooms(activeFloorId, rooms);
  }, [floors, activeFloorId, setRooms]);
}
