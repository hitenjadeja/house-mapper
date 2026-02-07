import { Toolbar } from './Toolbar';
import { FloorSelector } from './FloorSelector';
import { SidePanel } from './SidePanel';
import { StatusBar } from './StatusBar';
import { HelpOverlay } from './HelpOverlay';
import { SceneCanvas } from '../canvas/SceneCanvas';
import { useRoomDetection } from '../../hooks/useRoomDetection';
import { useAutoSave } from '../../hooks/useAutoSave';
import { useProjectLoader } from '../../hooks/useProjectLoader';

export function AppShell() {
  useRoomDetection();
  useAutoSave();
  useProjectLoader();

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 overflow-hidden">
      <Toolbar />
      <FloorSelector />
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 relative">
          <SceneCanvas />
        </div>
        <SidePanel />
      </div>
      <StatusBar />
      <HelpOverlay />
    </div>
  );
}
