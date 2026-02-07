import { useStore } from '../../store';

export function GridOverlay() {
  const viewMode = useStore((s) => s.viewMode);
  const yPos = viewMode === '3d' ? -0.01 : 0;

  return (
    <group position={[0, yPos, 0]}>
      {/* Main grid: 100x100 units, 0.5 unit cells = 200 divisions */}
      <gridHelper args={[100, 200, '#b0b0b0', '#d0d0d0']} />
      {/* Bold grid every 5 units overlay */}
      <gridHelper args={[100, 20, '#808080', '#808080']} />
    </group>
  );
}
