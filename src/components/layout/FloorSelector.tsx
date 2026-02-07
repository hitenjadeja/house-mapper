import { useStore } from '../../store';

export function FloorSelector() {
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const setActiveFloor = useStore((s) => s.setActiveFloor);
  const addFloor = useStore((s) => s.addFloor);
  const viewMode = useStore((s) => s.viewMode);

  const handleAddFloor = () => {
    const nextLevel = floors.length;
    const name = `Floor ${nextLevel + 1}`;
    addFloor(name, nextLevel);
  };

  if (viewMode === '3d') return null;

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-1 flex items-center gap-1">
      <span className="text-xs text-gray-500 mr-2 font-medium">Floors:</span>
      {floors.map((floor) => (
        <button
          key={floor.id}
          onClick={() => setActiveFloor(floor.id)}
          className={`px-3 py-1 text-xs rounded transition-colors ${
            activeFloorId === floor.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {floor.name}
        </button>
      ))}
      <button
        onClick={handleAddFloor}
        className="px-2 py-1 text-xs bg-gray-100 text-gray-600 hover:bg-gray-200 rounded ml-1"
        title="Add floor"
      >
        +
      </button>
    </div>
  );
}
