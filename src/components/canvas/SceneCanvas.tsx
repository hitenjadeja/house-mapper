import { Canvas } from '@react-three/fiber';
import { SceneManager } from './SceneManager';
import { CameraController } from './CameraController';
import { SceneLighting } from './SceneLighting';
import { GridOverlay } from './GridOverlay';
import { useStore } from '../../store';

export function SceneCanvas() {
  const clearSelection = useStore((s) => s.clearSelection);

  return (
    <div className="w-full h-full">
      <Canvas
        orthographic
        camera={{
          position: [0, 50, 0],
          zoom: 30,
          near: 0.1,
          far: 1000,
          up: [0, 0, -1],
        }}
        gl={{ antialias: true }}
        onPointerMissed={() => clearSelection()}
      >
        <color attach="background" args={['#f8f9fa']} />
        <SceneLighting />
        <GridOverlay />
        <CameraController />
        <SceneManager />
      </Canvas>
    </div>
  );
}
