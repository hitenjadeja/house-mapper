export function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={0.8}
        castShadow={false}
      />
      <directionalLight
        position={[-10, 15, -10]}
        intensity={0.3}
      />
    </>
  );
}
