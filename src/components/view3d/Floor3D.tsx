import type { Floor } from '../../types';
import { Wall3D } from './Wall3D';
import { FloorSlab3D } from './FloorSlab3D';
import { Door3D } from './Door3D';
import { Window3D } from './Window3D';

interface Floor3DProps {
  floor: Floor;
  elevation: number;
}

export function Floor3D({ floor, elevation }: Floor3DProps) {
  return (
    <group>
      {/* Floor slabs */}
      {floor.rooms.map((room) => (
        <FloorSlab3D key={room.id} room={room} elevation={elevation} />
      ))}

      {/* Walls with opening cutouts */}
      {floor.walls.map((wall) => (
        <Wall3D
          key={wall.id}
          wall={wall}
          elevation={elevation}
          openings={floor.openings}
        />
      ))}

      {/* Door and window visuals */}
      {floor.openings.map((opening) => {
        const wall = floor.walls.find((w) => w.id === opening.wallId);
        if (!wall) return null;
        if (opening.type === 'door') {
          return <Door3D key={opening.id} opening={opening} wall={wall} elevation={elevation} />;
        }
        return <Window3D key={opening.id} opening={opening} wall={wall} elevation={elevation} />;
      })}
    </group>
  );
}
