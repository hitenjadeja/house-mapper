import { useStore } from '../../store';
import type { PanelView } from '../../types';
import { WallProperties } from '../panels/WallProperties';
import { OpeningProperties } from '../panels/OpeningProperties';
import { RoomProperties } from '../panels/RoomProperties';
import { RoofProperties } from '../panels/RoofProperties';
import { TerrainProperties } from '../panels/TerrainProperties';
import { ProjectProperties } from '../panels/ProjectProperties';

const panelTabs: { view: PanelView; label: string }[] = [
  { view: 'properties', label: 'Properties' },
  { view: 'floors', label: 'Floors' },
  { view: 'roof', label: 'Roof' },
  { view: 'terrain', label: 'Terrain' },
  { view: 'project', label: 'Project' },
];

export function SidePanel() {
  const activePanelView = useStore((s) => s.activePanelView);
  const setActivePanelView = useStore((s) => s.setActivePanelView);
  const selection = useStore((s) => s.selection);

  return (
    <div className="w-64 bg-white border-l border-gray-200 flex flex-col">
      <div className="flex border-b border-gray-200">
        {panelTabs.map((tab) => (
          <button
            key={tab.view}
            onClick={() => setActivePanelView(tab.view)}
            className={`flex-1 px-2 py-2 text-xs font-medium transition-colors ${
              activePanelView === tab.view
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex-1 p-3 overflow-y-auto">
        {activePanelView === 'properties' && (
          <div>
            {selection.type === 'wall' && <WallProperties />}
            {selection.type === 'opening' && <OpeningProperties />}
            {selection.type === 'room' && <RoomProperties />}
            {!selection.entityId && (
              <p className="text-sm text-gray-400">
                Nothing selected. Click an element to see its properties.
              </p>
            )}
          </div>
        )}
        {activePanelView === 'floors' && (
          <p className="text-sm text-gray-400">Floor management panel</p>
        )}
        {activePanelView === 'roof' && (
          <RoofProperties />
        )}
        {activePanelView === 'terrain' && <TerrainProperties />}
        {activePanelView === 'project' && <ProjectProperties />}
      </div>
    </div>
  );
}
