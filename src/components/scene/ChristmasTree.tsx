import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { MTLLoader, OBJLoader } from 'three-stdlib';
import { getSpruceBranchRadius } from '../../utils/treePositions';

const TARGET_TREE_HEIGHT = 5.75;

// Смещение звезды в сторону (положительное X — вправо, отрицательное — влево)
const STAR_SIDE_OFFSET_X = 0.02;
// Смещение гирлянды к центру ёлки (уменьшает радиус спирали)
const GARLAND_INWARD_OFFSET = 0.04;

interface ChristmasTreeProps {
  /** Скрыть встроенные в модель игрушки, чтобы оставить только интерактивные пожелания */
  hideEmbeddedToys?: boolean;
  /** Смещение звезды по оси X (в сторону, где заканчивается ёлка) */
  starOffsetX?: number;
  /** Смещение гирлянды к центру ёлки */
  garlandInwardOffset?: number;
}

class TreeErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <FallbackSpruce />;
    }
    return this.props.children;
  }
}

/**
 * Светящаяся 5-конечная звезда на верхушку ёлки
 */
function TreeTopStar({
  position,
}: {
  position: [number, number, number];
}) {
  const starGroupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.42;
    const innerRadius = 0.17;

    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI) / points + Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const yPos = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, yPos);
      else shape.lineTo(x, yPos);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    });
    geo.center();
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (starGroupRef.current) {
      starGroupRef.current.rotation.y = elapsed * 0.45;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 4.2 + Math.sin(elapsed * 2.8) * 0.8;
    }
  });

  return (
    <group ref={starGroupRef} position={position}>
      {/* Золотой наконечник-держатель, надеваемый на макушку */}
      <mesh position={[0, -0.34, 0]}>
        <cylinderGeometry args={[0.025, 0.075, 0.34, 16]} />
        <meshStandardMaterial color="#e0a938" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Светящаяся объемная звезда */}
      <mesh geometry={starGeometry} castShadow>
        <meshStandardMaterial
          color="#fff3b0"
          emissive="#ffb703"
          emissiveIntensity={2.2}
          metalness={0.35}
          roughness={0.15}
          toneMapped={false}
        />
      </mesh>

      {/* Внутренний мягкий световой ореол */}
      <mesh>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshBasicMaterial
          color="#ffd166"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Точечный источник тёплого света на верхние ветви */}
      <pointLight
        ref={lightRef}
        color="#ffd166"
        intensity={4.5}
        distance={6.5}
        decay={2}
      />
    </group>
  );
}

/**
 * Светящаяся детализированная спиральная гирлянда во всю высоту ёлки
 */
function SpiralGarland({
  treeHeight = TARGET_TREE_HEIGHT,
  turns = 7.5,
  bulbCount = 165,
  inwardOffset = GARLAND_INWARD_OFFSET,
}: {
  treeHeight?: number;
  turns?: number;
  bulbCount?: number;
  inwardOffset?: number;
}) {
  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const socketsRef = useRef<THREE.InstancedMesh>(null);

  const palette = useMemo(
    () => [
      new THREE.Color('#fff1c9'), // Тёплый ламповый
      new THREE.Color('#ffb703'), // Золотисто-янтарный
      new THREE.Color('#ff5d8f'), // Рубиново-розовый
      new THREE.Color('#4cc9f0'), // Ледяной голубой
    ],
    [],
  );

  const { wireGeometry, bulbTransforms } = useMemo(() => {
    const curvePoints: THREE.Vector3[] = [];
    const totalSegments = 300;
    const bottomY = 0.55;
    const topY = treeHeight - 0.35;
    const spanY = topY - bottomY;

    for (let i = 0; i <= totalSegments; i += 1) {
      const t = i / totalSegments;
      const angle = t * turns * Math.PI * 2;
      const sag = Math.sin(angle * 7) * 0.032 * (1 - t * 0.5);
      const y = bottomY + t * spanY + sag;
      // Сдвигаем гирлянду ближе к центру ёлки
      const radius = Math.max(0.06, getSpruceBranchRadius(t) * 0.85 - inwardOffset);

      curvePoints.push(
        new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
      );
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeometry = new THREE.TubeGeometry(curve, 320, 0.011, 6, false);

    const transforms: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion }> = [];
    const upAxis = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < bulbCount; i += 1) {
      const u = i / (bulbCount - 1);
      const pos = curve.getPointAt(u);
      const outwardDir = new THREE.Vector3(pos.x, -0.42, pos.z).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, outwardDir);
      transforms.push({ position: pos, quaternion: quat });
    }

    return { wireGeometry: tubeGeometry, bulbTransforms: transforms };
  }, [treeHeight, turns, bulbCount, inwardOffset]);

  useLayoutEffect(() => {
    const bulbs = bulbsRef.current;
    const sockets = socketsRef.current;
    if (!bulbs || !sockets) return;

    const dummy = new THREE.Object3D();

    bulbTransforms.forEach((item, index) => {
      dummy.position.copy(item.position);
      dummy.quaternion.copy(item.quaternion);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sockets.setMatrixAt(index, dummy.matrix);

      dummy.translateY(0.032);
      dummy.updateMatrix();
      bulbs.setMatrixAt(index, dummy.matrix);

      bulbs.setColorAt(index, palette[index % palette.length]);
    });

    sockets.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  }, [bulbTransforms, palette]);

  useFrame(({ clock }) => {
    const bulbs = bulbsRef.current;
    if (!bulbs) return;

    const elapsed = clock.getElapsedTime();
    const color = new THREE.Color();

    for (let i = 0; i < bulbCount; i += 1) {
      const base = palette[i % palette.length];
      const wave = 1.15 + 0.85 * Math.sin(elapsed * 3.1 - i * 0.28);
      color.copy(base).multiplyScalar(wave);
      bulbs.setColorAt(i, color);
    }

    if (bulbs.instanceColor) {
      bulbs.instanceColor.needsUpdate = true;
    }
  });

  useEffect(() => {
    return () => {
      wireGeometry.dispose();
    };
  }, [wireGeometry]);

  return (
    <group name="spiral-garland">
      <mesh geometry={wireGeometry}>
        <meshStandardMaterial color="#0b3b2c" roughness={0.75} metalness={0.15} />
      </mesh>

      <instancedMesh ref={socketsRef} args={[undefined, undefined, bulbCount]}>
        <cylinderGeometry args={[0.014, 0.017, 0.028, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
      </instancedMesh>

      <instancedMesh ref={bulbsRef} args={[undefined, undefined, bulbCount]}>
        <capsuleGeometry args={[0.018, 0.026, 6, 10]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffe8a3"
          emissiveIntensity={1.65}
          roughness={0.1}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function FallbackSpruce({ starOffsetX = STAR_SIDE_OFFSET_X }: { starOffsetX?: number }) {
  const tiers = [
    { y: 1.35, radius: 1.95, height: 2.25, color: '#123f2d' },
    { y: 2.25, radius: 1.72, height: 2.25, color: '#174b34' },
    { y: 3.15, radius: 1.42, height: 2.15, color: '#1b5539' },
    { y: 4.05, radius: 1.08, height: 2.0, color: '#205d3e' },
    { y: 4.85, radius: 0.72, height: 1.65, color: '#286846' },
  ];

  return (
    <group>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.29, 1.05, 12]} />
        <meshStandardMaterial color="#53351f" roughness={1} />
      </mesh>
      {tiers.map((tier, i) => (
        <mesh key={i} position={[0, tier.y, 0]} castShadow receiveShadow>
          <coneGeometry args={[tier.radius, tier.height, 12, 5]} />
          <meshStandardMaterial color={tier.color} roughness={0.96} flatShading />
        </mesh>
      ))}
      <SpiralGarland treeHeight={5.75} inwardOffset={GARLAND_INWARD_OFFSET} />
      <TreeTopStar position={[starOffsetX, 5.88, 0]} />
    </group>
  );
}

function LoadedObjSpruce({
  hideEmbeddedToys,
  starOffsetX = STAR_SIDE_OFFSET_X,
  garlandInwardOffset = GARLAND_INWARD_OFFSET,
}: {
  hideEmbeddedToys: boolean;
  starOffsetX?: number;
  garlandInwardOffset?: number;
}) {
  const materials = useLoader(MTLLoader, '/models/spruce.mtl', (loader) => {
    loader.setResourcePath('/models/');
  });

  const obj = useLoader(OBJLoader, '/models/spruce.obj', (loader) => {
    materials.preload();
    loader.setMaterials(materials);
  });

  const { model, starPosition } = useMemo(() => {
    const root = obj.clone(true);
    root.visible = true;

    root.traverse((child) => {
      child.visible = true;
      const name = child.name.toLowerCase();

      if (name.includes('pplane')) {
        child.visible = false;
        return;
      }
      if (
        hideEmbeddedToys &&
        (name.includes('toy') || name.includes('cap') || name.includes('gift'))
      ) {
        child.visible = false;
        return;
      }

      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.visible = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        if (mesh.geometry && !mesh.geometry.attributes.normal) {
          mesh.geometry.computeVertexNormals();
        }

        const rawMats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];

        const fixedMats = rawMats.map((mat) => {
          const map = mat && 'map' in mat ? (mat as THREE.MeshPhongMaterial).map : null;
          if (map) {
            map.colorSpace = THREE.SRGBColorSpace;
            map.needsUpdate = true;
          }

          return new THREE.MeshStandardMaterial({
            map: map ?? null,
            color: map ? '#ffffff' : '#1e5c3e',
            roughness: 0.88,
            metalness: 0.04,
            alphaTest: map ? 0.35 : 0,
            side: THREE.DoubleSide,
          });
        });

        mesh.material = Array.isArray(mesh.material) ? fixedMats : fixedMats[0];
      }
    });

    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && child.visible) {
        box.expandByObject(child);
      }
    });

    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = size.y > 0.0001 ? TARGET_TREE_HEIGHT / size.y : 1;
    root.scale.multiplyScalar(scale);

    root.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3();
    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && child.visible) {
        scaledBox.expandByObject(child);
      }
    });

    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    root.position.x -= scaledCenter.x;
    root.position.z -= scaledCenter.z;
    root.position.y -= scaledBox.min.y;
    root.updateMatrixWorld(true);

    // Ищем самую высокую точку видимой кроны, чтобы посадить звезду точно на макушку
    let highestPoint = new THREE.Vector3(0, scaledBox.max.y - scaledBox.min.y, 0);
    let maxY = -Infinity;
    const vertex = new THREE.Vector3();

    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && child.visible) {
        const mesh = child as THREE.Mesh;
        const posAttr = mesh.geometry?.attributes?.position;
        if (posAttr) {
          for (let i = 0; i < posAttr.count; i += 1) {
            vertex.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
            if (vertex.y > maxY) {
              maxY = vertex.y;
              highestPoint = vertex.clone();
            }
          }
        }
      }
    });

    return {
      model: root,
      starPosition: [
        highestPoint.x + starOffsetX,
        highestPoint.y + 0.14,
        highestPoint.z,
      ] as [number, number, number],
    };
  }, [obj, hideEmbeddedToys, starOffsetX]);

  useEffect(() => {
    return () => {
      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [model]);

  return (
    <group>
      <primitive object={model} />
      <SpiralGarland
        treeHeight={TARGET_TREE_HEIGHT}
        inwardOffset={garlandInwardOffset}
      />
      <TreeTopStar position={starPosition} />
    </group>
  );
}

export function ChristmasTree({
  hideEmbeddedToys = true,
  starOffsetX = STAR_SIDE_OFFSET_X,
  garlandInwardOffset = GARLAND_INWARD_OFFSET,
}: ChristmasTreeProps) {
  return (
    <TreeErrorBoundary>
      <LoadedObjSpruce
        hideEmbeddedToys={hideEmbeddedToys}
        starOffsetX={starOffsetX}
        garlandInwardOffset={garlandInwardOffset}
      />
    </TreeErrorBoundary>
  );
}