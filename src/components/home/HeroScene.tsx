"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

function waffleTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d8a15c";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#a96f32";
  g.lineWidth = 7;
  for (let i = -256; i < 512; i += 42) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.beginPath(); g.moveTo(i, 256); g.lineTo(i + 256, 0); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Scoop({ y, r, color, speed, distort = 0.18 }: { y: number; r: number; color: string; speed: number; distort?: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[r, 96, 96]} />
        <MeshDistortMaterial color={color} roughness={0.42} metalness={0} distort={distort} speed={speed} />
      </mesh>
      {/* frilled lip where the scoop meets what's below */}
      <mesh position={[0, -r * 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r * 0.82, r * 0.17, 24, 64]} />
        <MeshDistortMaterial color={color} roughness={0.45} distort={0.35} speed={speed} />
      </mesh>
    </group>
  );
}

function Sprinkles({ count = 70, still }: { count?: number; still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        a: Math.random() * Math.PI * 2,
        r: 1.6 + Math.random() * 1.1,
        y: -1.2 + Math.random() * 4.2,
        s: 0.15 + Math.random() * 0.35,
        rot: new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3),
      })),
    [count]
  );
  const colors = ["#E7A1A7", "#A8BF8A", "#F1B64A", "#C9B68D", "#F6F0E5", "#76513D"];
  const m = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) ref.current!.setColorAt(i, c.set(colors[i % colors.length]));
    ref.current!.instanceColor!.needsUpdate = true;
  }, [count]);
  useFrame((st) => {
    const t = still ? 0 : st.clock.elapsedTime;
    data.forEach((d, i) => {
      const a = d.a + t * d.s * 0.25;
      m.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * d.s + i) * 0.12, Math.sin(a) * d.r);
      m.rotation.set(d.rot.x + t * d.s, d.rot.y + t * d.s, d.rot.z);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <capsuleGeometry args={[0.035, 0.16, 4, 8]} />
      <meshStandardMaterial roughness={0.5} />
    </instancedMesh>
  );
}

function Cone({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const tex = useMemo(waffleTexture, []);
  useFrame((st, dt) => {
    if (!group.current) return;
    const targetY = st.pointer.x * 0.55 + (still ? 0 : st.clock.elapsedTime * 0.18);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -st.pointer.y * 0.18, 3, dt);
    if (ring.current && !still) ring.current.rotation.z += dt * 0.25;
  });
  const sp = still ? 0 : 1.4;
  return (
    <group ref={group} position={[0, -0.9, 0]}>
      <Float speed={still ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.6}>
        <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.92, 2.6, 64, 1]} />
          <meshStandardMaterial map={tex} roughness={0.85} />
        </mesh>
        <Scoop y={1.0} r={0.98} color="#F4E8CF" speed={sp} />
        <Scoop y={2.15} r={0.84} color="#E9A2AB" speed={sp * 1.1} />
        <Scoop y={3.1} r={0.66} color="#5A3A2B" speed={sp * 0.9} distort={0.22} />
        <mesh position={[0.08, 3.86, 0.05]} castShadow>
          <sphereGeometry args={[0.17, 32, 32]} />
          <meshPhysicalMaterial color="#9b1c2c" roughness={0.15} clearcoat={1} />
        </mesh>
      </Float>
      <mesh ref={ring} position={[0, 1.5, 0]} rotation={[Math.PI / 2.3, 0.2, 0]}>
        <torusGeometry args={[2.25, 0.012, 16, 160]} />
        <meshStandardMaterial color="#C9B68D" metalness={1} roughness={0.25} />
      </mesh>
      <Sprinkles still={still} />
    </group>
  );
}

function Satellite({ pos, color, r, still }: { pos: [number, number, number]; color: string; r: number; still: boolean }) {
  return (
    <Float speed={still ? 0 : 2} floatIntensity={1.2} rotationIntensity={0.6}>
      <mesh position={pos}>
        <sphereGeometry args={[r, 64, 64]} />
        <MeshDistortMaterial color={color} roughness={0.4} distort={0.25} speed={still ? 0 : 1.5} />
      </mesh>
    </Float>
  );
}

/** Pull the camera back on narrow/portrait canvases so the whole cone and its orbit stay in frame. */
function ResponsiveCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    camera.position.z = aspect < 1 ? Math.min(16, 9.5 / Math.max(aspect, 0.55)) : 10;
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function HeroScene() {
  const reduce = !!useReducedMotion();
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.1, 10], fov: 34 }} gl={{ antialias: true, alpha: true }} shadows>
      <ResponsiveCamera />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} castShadow color="#fff4e0" />
      <directionalLight position={[-5, 2, -3]} intensity={0.8} color="#C9B68D" />
      <Cone still={reduce} />
      <Satellite pos={[-2.3, 2.4, -1.5]} color="#F1B64A" r={0.38} still={reduce} />
      <Satellite pos={[2.2, -0.4, -0.8]} color="#A8BF8A" r={0.45} still={reduce} />
      <Satellite pos={[1.9, 3.0, -2.5]} color="#F6F0E5" r={0.26} still={reduce} />
      <ContactShadows position={[0, -3.35, 0]} opacity={0.45} scale={9} blur={2.8} far={4} color="#000" />
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[8, 3, 1]} color="#fff8ec" />
        <Lightformer intensity={1.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#C9B68D" />
        <Lightformer intensity={0.8} position={[6, -1, 0]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#ffffff" />
      </Environment>
    </Canvas>
  );
}
