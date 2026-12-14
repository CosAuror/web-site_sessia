import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SNOW_COUNT = 1400;

export function Snowfall() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const values = new Float32Array(SNOW_COUNT * 3);
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      values[i * 3] = (Math.random() - 0.5) * 16;
      values[i * 3 + 1] = Math.random() * 12;
      values[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    return values;
  }, []);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    if (!points) return;

    const attribute = points.geometry.attributes.position;
    const values = attribute.array as Float32Array;
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < SNOW_COUNT; i += 1) {
      const x = i * 3;
      const y = x + 1;

      values[y] -= delta * (0.45 + (i % 7) * 0.1);
      values[x] += Math.sin(elapsed * 0.45 + i) * delta * 0.08;

      if (values[y] < -1) {
        values[y] = 11;
        values[x] = (Math.random() - 0.5) * 16;
      }
    }

    attribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#E8F3FF"
        size={0.045}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
