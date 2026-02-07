import { useStore } from '../../store';
import { DrawingCanvas2D } from '../drawing2d/DrawingCanvas2D';
import { Scene3D } from '../view3d/Scene3D';

export function SceneManager() {
  const viewMode = useStore((s) => s.viewMode);

  if (viewMode === '2d') {
    return <DrawingCanvas2D />;
  }

  return <Scene3D />;
}
