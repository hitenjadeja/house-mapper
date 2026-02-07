import { useCallback, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Point2D } from '../types';

const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const intersection = new THREE.Vector3();
const pointer = new THREE.Vector2();

export function useCanvasPointer() {
  const { camera, gl } = useThree();
  const lastPoint = useRef<Point2D | null>(null);

  const getWorldPoint = useCallback(
    (event: { clientX: number; clientY: number }): Point2D | null => {
      const rect = gl.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.ray.intersectPlane(plane, intersection);
      if (!hit) return null;

      const point: Point2D = { x: intersection.x, y: intersection.z };
      lastPoint.current = point;
      return point;
    },
    [camera, gl]
  );

  return { getWorldPoint, lastPoint };
}
