"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface CinemaScreenMeshProps {
  videoElement: HTMLVideoElement | null;
  posterUrl: string;
  isPlaying: boolean;
}

function CinemaScreenMesh({
  videoElement,
  posterUrl,
  isPlaying,
}: CinemaScreenMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  const videoTexture = useMemo(() => {
    if (!videoElement) return null;
    const tex = new THREE.VideoTexture(videoElement);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, [videoElement]);

  const posterTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(posterUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [posterUrl]);

  useEffect(() => {
    return () => {
      videoTexture?.dispose();
    };
  }, [videoTexture]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Gentle floating cinema screen motion + subtle mouse parallax
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.08 + 0.15;
      groupRef.current.rotation.y =
        Math.sin(t * 0.35) * 0.03 + state.pointer.x * 0.08;
      groupRef.current.rotation.x = -state.pointer.y * 0.04;
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = isPlaying ? 0.22 + Math.sin(t * 2) * 0.04 : 0.12;
    }
    if (videoTexture && videoElement && videoElement.readyState >= 2) {
      videoTexture.needsUpdate = true;
    }
  });

  // Exact 16:9 aspect ratio so the original video is never distorted
  const screenW = 7.36;
  const screenH = 4.14;

  return (
    <group ref={groupRef}>
      {/* Ambient cinema backlight halo */}
      <mesh ref={glowRef} position={[0, 0, -0.22]}>
        <planeGeometry args={[screenW + 1.4, screenH + 1.2]} />
        <meshBasicMaterial
          color="#d4af37"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer Luxury Champagne Gold Frame */}
      <mesh position={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[screenW + 0.36, screenH + 0.36, 0.14]} />
        <meshStandardMaterial
          color="#d4af37"
          metalness={0.88}
          roughness={0.22}
        />
      </mesh>

      {/* Inner Velvet Matte Bezel */}
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[screenW + 0.14, screenH + 0.14, 0.06]} />
        <meshStandardMaterial color="#0d0a0c" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Main 16:9 Video Surface */}
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[screenW, screenH]} />
        <meshBasicMaterial
          map={
            videoElement && videoElement.readyState >= 2 && videoTexture
              ? videoTexture
              : posterTexture
          }
          toneMapped={false}
        />
      </mesh>

      {/* Corner Gold Accents */}
      {[
        [-screenW / 2 - 0.16, screenH / 2 + 0.16],
        [screenW / 2 + 0.16, screenH / 2 + 0.16],
        [-screenW / 2 - 0.16, -screenH / 2 - 0.16],
        [screenW / 2 + 0.16, -screenH / 2 - 0.16],
      ].map(([cx, cy], idx) => (
        <mesh key={idx} position={[cx, cy, 0.02]}>
          <boxGeometry args={[0.16, 0.16, 0.08]} />
          <meshStandardMaterial
            color="#f3e5ab"
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

interface Cinema3DStageProps {
  videoElement: HTMLVideoElement | null;
  posterUrl: string;
  isPlaying: boolean;
}

export default function Cinema3DStage({
  videoElement,
  posterUrl,
  isPlaying,
}: Cinema3DStageProps) {
  return (
    <div className="relative h-[420px] sm:h-[520px] lg:h-[580px] w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#0b080a] via-[#130e12] to-[#080607]">
      <Canvas
        shadows
        camera={{ position: [0, 0.35, 7.6], fov: 44 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#090709"]} />
        <fog attach="fog" args={["#090709", 8, 20]} />

        <ambientLight intensity={0.7} />
        <spotLight
          position={[0, 6, 6]}
          angle={0.55}
          penumbra={0.8}
          intensity={3.5}
          color="#f3e5ab"
          castShadow
        />
        <pointLight position={[-5, 2, 4]} intensity={1.5} color="#d4af37" />
        <pointLight position={[5, 2, 4]} intensity={1.5} color="#e8b4b8" />

        {/* Floating golden cinema dust */}
        <Sparkles
          count={75}
          scale={[12, 7, 8]}
          size={2.2}
          speed={0.3}
          color="#f3e5ab"
        />

        <CinemaScreenMesh
          videoElement={videoElement}
          posterUrl={posterUrl}
          isPlaying={isPlaying}
        />

        {/* Reflective Theater Floor */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -2.55, 0]}
          receiveShadow
        >
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial
            color="#0b080a"
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>

        <OrbitControls
          enableZoom={true}
          minDistance={5.2}
          maxDistance={10.5}
          minPolarAngle={Math.PI / 2.6}
          maxPolarAngle={Math.PI / 1.85}
          minAzimuthAngle={-Math.PI / 5}
          maxAzimuthAngle={Math.PI / 5}
          enablePan={false}
        />
      </Canvas>

      <div className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#0a0809]/75 border border-[#d4af37]/35 px-3.5 py-1 text-[10px] tracking-[0.22em] uppercase text-[#f3e5ab] backdrop-blur-md">
        3D Virtual Cinema • Drag to Orbit • Scroll to Zoom
      </div>
    </div>
  );
}
