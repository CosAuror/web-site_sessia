import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { Wish } from '../../types/wish';
import { ChristmasTree } from './ChristmasTree';
import { TreeOrnaments } from './TreeOrnaments';
import { SceneLighting } from './SceneLighting';
import { Snowfall } from './Snowfall';
import { CameraController } from './CameraController';
import { ForestEnvironment } from './ForestEnvironment';

interface ChristmasSceneProps { wishes: Wish[]; selectedWish: Wish | null; onSelectWish: (wish: Wish) => void; }

export function ChristmasScene({ wishes, selectedWish, onSelectWish }: ChristmasSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  return <div className="absolute inset-0">
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [8, 6, 10], fov: 43, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.setClearColor('#172b31'); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; }}>
      <color attach="background" args={['#172b31']} />
      <fog attach="fog" args={['#172b31', 15, 39]} />
      <SceneLighting />
      <ForestEnvironment />
      <Suspense fallback={null}>
        <ChristmasTree />
      </Suspense>
      <TreeOrnaments wishes={wishes} onSelect={onSelectWish} />
      <Snowfall />
      <CameraController selectedWish={selectedWish} controlsRef={controlsRef} />
      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.06}
        minDistance={4} maxDistance={22} minPolarAngle={0.25} maxPolarAngle={Math.PI / 2 - 0.025}
        target={[0, 2.7, 0]} enablePan={false} rotateSpeed={0.55} zoomSpeed={0.7} />
      <EffectComposer><Bloom intensity={0.48} luminanceThreshold={0.76} luminanceSmoothing={0.9} mipmapBlur /></EffectComposer>
    </Canvas>
  </div>;
}
