import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useStore } from '../../store';
import { useEffect } from 'react';
import * as THREE from 'three';

export function CameraController() {
  const viewMode = useStore((s) => s.viewMode);
  const { camera, gl, set } = useThree();

  useEffect(() => {
    if (viewMode === '2d') {
      if (camera instanceof THREE.OrthographicCamera) {
        camera.position.set(0, 50, 0);
        camera.up.set(0, 0, -1);
        camera.lookAt(0, 0, 0);
        camera.zoom = 30;
        camera.updateProjectionMatrix();
      }
    } else {
      if (camera instanceof THREE.OrthographicCamera) {
        camera.position.set(20, 20, 20);
        camera.up.set(0, 1, 0);
        camera.lookAt(0, 0, 0);
        camera.zoom = 15;
        camera.updateProjectionMatrix();
      }
    }
  }, [viewMode, camera]);

  return (
    <OrbitControls
      makeDefault
      enableRotate={viewMode === '3d'}
      enablePan={true}
      enableZoom={true}
      maxPolarAngle={viewMode === '2d' ? Math.PI / 2 : Math.PI / 2.1}
      minPolarAngle={viewMode === '2d' ? Math.PI / 2 : 0.1}
      mouseButtons={{
        LEFT: viewMode === '2d' ? -1 as never : 0,
        MIDDLE: 2,
        RIGHT: 2,
      }}
    />
  );
}
