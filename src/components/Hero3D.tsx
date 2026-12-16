import { Float, useTexture } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight R3F hero visual: the editorial shoe still-life is presented
 * as a slowly floating, mouse-reactive plane with a warm accent rim.
 * The parent hero always renders the same image underneath, so the
 * experience stays cinematic even if WebGL is unavailable.
 */
function ShoePlate() {
  const texture = useTexture('/images/hero-shoe.webp');
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const t = state.clock.elapsedTime;
    node.position.y = Math.sin(t * 0.9) * 0.08;
    node.rotation.z = Math.sin(t * 0.5) * 0.03;
    const pointer = state.pointer;
    target.current.x += (pointer.x * 0.22 - target.current.x) * Math.min(1, delta * 3);
    target.current.y += (pointer.y * 0.14 - target.current.y) * Math.min(1, delta * 3);
    node.rotation.y += (target.current.x - node.rotation.y) * Math.min(1, delta * 4);
    node.rotation.x += (-target.current.y - node.rotation.x) * Math.min(1, delta * 4);
  });

  return (
    <group ref={group} rotation={[-0.08, -0.28, 0]}>
      <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.5}>
        <mesh>
          <planeGeometry args={[3.4, 4.25]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.012]}>
          <planeGeometry args={[3.52, 4.37]} />
          <meshBasicMaterial color="#b65b32" />
        </mesh>
      </Float>
      <mesh position={[-1.9, -1.25, -0.4]} rotation={[0.4, 0.3, 0.6]}>
        <torusGeometry args={[0.42, 0.035, 12, 48]} />
        <meshStandardMaterial color="#d77a48" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[2.05, 1.35, -0.5]} rotation={[1.1, 0.2, 0]}>
        <torusGeometry args={[0.3, 0.028, 12, 48]} />
        <meshStandardMaterial color="#e8cdbb" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function Hero3D() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.4} />
      <pointLight position={[4, 3, 4]} intensity={2.2} color="#ffd9bd" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#b65b32" />
      <Suspense fallback={null}>
        <ShoePlate />
      </Suspense>
    </Canvas>
  );
}
