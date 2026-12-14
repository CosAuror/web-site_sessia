export function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={1.35}
        color="#DCEAFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 4, 3]} color="#FFC979" intensity={16} distance={12} />
      <pointLight position={[4, 3, -4]} color="#629DFF" intensity={18} distance={15} />
      <pointLight position={[0, 5.5, 0]} color="#FFD36A" intensity={7} distance={7} />
    </>
  );
}
