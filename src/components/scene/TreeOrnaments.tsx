import { useMemo, useState } from 'react';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import type { Wish } from '../../types/wish';

interface TreeOrnamentsProps {
  wishes: Wish[];
  onSelect: (wish: Wish) => void;
  /** Дополнительное смещение игрушек к центру ёлки, если нужно подправить поверх treePositions */
  inwardOffset?: number;
}

function getInwardPosition(
  position: [number, number, number],
  inwardOffset: number,
): [number, number, number] {
  const [x, y, z] = position;
  const horizontalDist = Math.hypot(x, z);

  if (horizontalDist < 1e-5 || inwardOffset === 0) {
    return [x, y, z];
  }

  const nextDist = Math.max(0.1, horizontalDist - inwardOffset);
  const scale = nextDist / horizontalDist;

  return [x * scale, y, z * scale];
}

function createStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  const outerRadius = 0.22;
  const innerRadius = 0.095;

  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.022,
  });
  geometry.center();
  return geometry;
}

function createIcicleGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.018, -0.25),
    new THREE.Vector2(0.042, -0.16),
    new THREE.Vector2(0.034, -0.11),
    new THREE.Vector2(0.068, -0.03),
    new THREE.Vector2(0.058, 0.03),
    new THREE.Vector2(0.092, 0.11),
    new THREE.Vector2(0.075, 0.17),
    new THREE.Vector2(0.032, 0.21),
    new THREE.Vector2(0.0, 0.22),
  ];
  const geometry = new THREE.LatheGeometry(profile, 20);
  geometry.computeVertexNormals();
  return geometry;
}

interface OrnamentProps {
  wish: Wish;
  onSelect: (wish: Wish) => void;
  inwardOffset: number;
  geometries: {
    sphere: THREE.SphereGeometry;
    star: THREE.ExtrudeGeometry;
    icicle: THREE.LatheGeometry;
  };
}

function Ornament({ wish, onSelect, inwardOffset, geometries }: OrnamentProps) {
  const [hovered, setHovered] = useState(false);

  const materialSettings = {
    glossy: { roughness: 0.12, metalness: 0.25 },
    matte: { roughness: 0.85, metalness: 0.04 },
    metallic: { roughness: 0.18, metalness: 0.9 },
  } as const;

  const material = materialSettings[wish.material];

  const adjustedPosition = useMemo(
    () => getInwardPosition(wish.position, inwardOffset),
    [wish.position, inwardOffset],
  );

  const outwardYaw = useMemo(() => {
    const [x, , z] = adjustedPosition;
    return Math.atan2(x, z);
  }, [adjustedPosition]);

  const capY = wish.shape === 'icicle' ? 0.24 : wish.shape === 'star' ? 0.22 : 0.21;

  const activeGeometry =
    wish.shape === 'star'
      ? geometries.star
      : wish.shape === 'icicle'
        ? geometries.icicle
        : geometries.sphere;

  return (
    <Float speed={hovered ? 1.8 : 0.7} rotationIntensity={0.07} floatIntensity={0.03}>
      <group position={adjustedPosition} rotation={[0, outwardYaw, 0]}>
        <mesh position={[0, capY, 0]}>
          <cylinderGeometry args={[0.032, 0.038, 0.07, 12]} />
          <meshStandardMaterial color="#d8b56b" metalness={0.9} roughness={0.2} />
        </mesh>

        <mesh position={[0, capY + 0.05, 0]}>
          <torusGeometry args={[0.036, 0.01, 8, 16]} />
          <meshStandardMaterial color="#e9cf8a" metalness={0.92} roughness={0.18} />
        </mesh>

        <mesh
          geometry={activeGeometry}
          scale={hovered ? 1.22 : 1}
          castShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(wish);
          }}
        >
          <meshStandardMaterial
            color={wish.color}
            roughness={material.roughness}
            metalness={material.metalness}
            emissive={wish.color}
            emissiveIntensity={hovered ? 0.55 : 0.12}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function TreeOrnaments({
  wishes,
  onSelect,
  inwardOffset = 0,
}: TreeOrnamentsProps) {
  const geometries = useMemo(
    () => ({
      sphere: new THREE.SphereGeometry(0.185, 28, 28),
      star: createStarGeometry(),
      icicle: createIcicleGeometry(),
    }),
    [],
  );

  return (
    <group name="tree-ornaments">
      {wishes.map((wish) => (
        <Ornament
          key={wish.id}
          wish={wish}
          onSelect={onSelect}
          inwardOffset={inwardOffset}
          geometries={geometries}
        />
      ))}
    </group>
  );
}