"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles as DreiSparkles } from "@react-three/drei";
import * as THREE from "three";

interface FloatingFrameProps {
  imageUrl: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: [number, number, number];
  speed?: number;
}

function FloatingPhotoFrame({
  imageUrl,
  position,
  rotation,
  scale = [1.7, 2.2, 1],
  speed = 1,
}: FloatingFrameProps) {
  const groupRef = useRef<THREE.Group>(null);

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(imageUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [imageUrl]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * speed;
    groupRef.current.rotation.y =
      rotation[1] + Math.sin(t * 0.45) * 0.12 + state.pointer.x * 0.18;
    groupRef.current.rotation.x =
      rotation[0] + Math.cos(t * 0.35) * 0.06 - state.pointer.y * 0.1;
  });

  return (
    <Float speed={1.6 * speed} rotationIntensity={0.25} floatIntensity={0.6}>
      <group ref={groupRef} position={position} rotation={rotation}>
        {/* Outer Champagne Gold Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[scale[0] + 0.14, scale[1] + 0.14, 0.07]} />
          <meshStandardMaterial
            color="#d4af37"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>

        {/* Inner Ivory Mat */}
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[scale[0] + 0.05, scale[1] + 0.05]} />
          <meshStandardMaterial color="#faf7f2" roughness={0.6} />
        </mesh>

        {/* Photograph Surface */}
        <mesh position={[0, 0, 0.042]}>
          <planeGeometry args={[scale[0] - 0.04, scale[1] - 0.04]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </Float>
  );
}

interface HeroFrames3DProps {
  photos: string[];
}

export default function HeroFrames3D({ photos }: HeroFrames3DProps) {
  const p1 = photos[0] || "/media/photos/engagement-hero.jpg";
  const p2 = photos[1] || "/media/photos/engagement-rings.jpg";
  const p3 = photos[2] || "/media/photos/engagement-ceremony.jpg";

  return (
    <div className="h-[420px] sm:h-[480px] w-full">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.1} />
        <pointLight position={[5, 5, 5]} intensity={2.2} color="#f3e5ab" />
        <pointLight position={[-5, -3, 4]} intensity={1.4} color="#d4af37" />
        <DreiSparkles
          count={45}
          scale={8}
          size={2.2}
          speed={0.35}
          color="#f3e5ab"
        />
        <FloatingPhotoFrame
          imageUrl={p1}
          position={[-2.05, 0.25, -0.3]}
          rotation={[0.04, 0.28, -0.04]}
          scale={[1.55, 2.0, 1]}
          speed={0.9}
        />
        <FloatingPhotoFrame
          imageUrl={p2}
          position={[0, 0.05, 0.45]}
          rotation={[0, 0, 0]}
          scale={[1.75, 2.25, 1]}
          speed={1.05}
        />
        <FloatingPhotoFrame
          imageUrl={p3}
          position={[2.05, -0.2, -0.3]}
          rotation={[-0.04, -0.28, 0.04]}
          scale={[1.55, 2.0, 1]}
          speed={0.85}
        />
      </Canvas>
    </div>
  );
}
