import { useMemo } from 'react';

function Pine({ position, scale = 1, tone = 0 }: { position: [number, number, number]; scale?: number; tone?: number }) {
  const greens = ['#102f29', '#173d31', '#1b4938'];
  return <group position={position} scale={scale}>
    <mesh position={[0, 1.05, 0]} castShadow><cylinderGeometry args={[0.08, 0.13, 2.1, 7]} /><meshStandardMaterial color="#493725" /></mesh>
    {[0, 1, 2, 3].map((n) => <mesh key={n} position={[0, 0.55 + n * 0.42, 0]} castShadow>
      <coneGeometry args={[0.88 - n * 0.16, 1.25, 8]} />
      <meshStandardMaterial color={greens[(tone + n) % greens.length]} roughness={1} />
    </mesh>)}
    <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.9, 10, 8]} /><meshStandardMaterial color="#e8f1ed" roughness={1} transparent opacity={0.08} /></mesh>
  </group>;
}

export function ForestEnvironment() {
  const trees = useMemo(() => Array.from({ length: 42 }, (_, i) => {
    const angle = i * 2.399;
    const radius = 8 + (i % 5) * 1.35;
    return {
      position: [Math.cos(angle) * radius, -0.05, Math.sin(angle) * radius] as [number, number, number],
      scale: 1.5 + (i % 4) * 0.45,
      tone: i % 3,
    };
  }), []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
      <circleGeometry args={[40, 96]} />
      <meshStandardMaterial color="#dce8e8" roughness={0.98} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.105, 0]}>
      <circleGeometry args={[5.8, 64]} />
      <meshStandardMaterial color="#f4f7f4" roughness={1} />
    </mesh>
    {trees.map((tree, i) => <Pine key={i} {...tree} />)}
    {Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.4, r = 3.1 + (i % 4) * 0.48;
      return <mesh key={i} position={[Math.cos(a) * r, -0.08, Math.sin(a) * r]} scale={[0.45 + (i % 3) * 0.2, 0.12, 0.35]} receiveShadow>
        <sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#f8fbfa" roughness={1} />
      </mesh>;
    })}
  </group>;
}
