import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { Wish } from '../../types/wish';

interface CameraControllerProps {
  selectedWish: Wish | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export function CameraController({ selectedWish, controlsRef }: CameraControllerProps) {
  const { camera } = useThree();
  const destination = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const active = useRef(false);

  useEffect(() => {
    if (!selectedWish) {
      active.current = false;
      return;
    }

    const [x, y, z] = selectedWish.position;
    destination.current.set(x + 1.05, y + 0.65, z + 2.8);
    lookTarget.current.set(x, y, z);
    active.current = true;
  }, [selectedWish]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!active.current || !controls) return;

    const alpha = 1 - Math.exp(-3.2 * delta);
    camera.position.lerp(destination.current, alpha);
    controls.target.lerp(lookTarget.current, alpha);
    controls.update();

    if (
      camera.position.distanceTo(destination.current) < 0.025 &&
      controls.target.distanceTo(lookTarget.current) < 0.025
    ) {
      active.current = false;
    }
  });

  return null;
}
