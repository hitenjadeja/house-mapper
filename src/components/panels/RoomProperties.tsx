import { useStore } from '../../store';
import { formatArea } from '../../utils/units';
import { ROOM_COLORS } from '../../utils/colors';

export function RoomProperties() {
  const selection = useStore((s) => s.selection);
  const floors = useStore((s) => s.floors);
  const updateRoom = useStore((s) => s.updateRoom);
  const unitSystem = useStore((s) => s.unitSystem);

  if (selection.type !== 'room' || !selection.entityId) return null;

  let room = null;
  for (const floor of floors) {
    room = floor.rooms.find((r) => r.id === selection.entityId);
    if (room) break;
  }
  if (!room) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Room Properties</h3>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Name</label>
        <input
          type="text"
          value={room.name}
          onChange={(e) => updateRoom(room!.id, { name: e.target.value })}
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        />
      </div>

      <div>
        <label className="text-xs text-gray-500">Area</label>
        <p className="text-sm font-mono text-gray-700">{formatArea(room.area, unitSystem)}</p>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Floor Material</label>
        <select
          value={room.floorMaterial}
          onChange={(e) => updateRoom(room!.id, { floorMaterial: e.target.value })}
          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
        >
          {['hardwood', 'tile', 'carpet', 'concrete', 'laminate', 'marble'].map((m) => (
            <option key={m} value={m}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">Color</label>
        <div className="flex gap-1 flex-wrap">
          {ROOM_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => updateRoom(room!.id, { color: c })}
              className={`w-6 h-6 rounded border-2 ${
                room!.color === c ? 'border-blue-600' : 'border-gray-200'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
