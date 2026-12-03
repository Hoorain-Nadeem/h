import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// One persistent canvas for the whole journey. The camera flies forward along -Z through five "worlds";
// its position is driven by the GSAP master timeline's progress (shared via `master`), so the 3D and the DOM never drift apart.
export const SCENES = 5;
export const PALETTE_HEX = ['#2dbeaf', '#f4bb3c', '#f26c62', '#5aa9ff', '#2dbeaf'];
const PALETTE = PALETTE_HEX.map((c) => new THREE.Color(c));
const GAP = 14;
const CAM0 = 9;
const LAST = (SCENES - 1) * GAP;
const N = 21;

const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Camera lingers at each world (readable hold), then rushes to the next during the transition window.
function camAt(t) {
  const k = Math.min(Math.floor(t), SCENES - 2);
  const s = smooth(0.25, 0.75, t - k);
  return { pos: k + s, bell: Math.sin(Math.PI * s) };
}

function Rig({ master, shared }) {
  const { camera } = useThree();
  useFrame((state) => {
    const t = (master.current ? master.current.progress() : 0) * (SCENES - 1);
    const { pos, bell } = camAt(t);
    const el = state.clock.elapsedTime;
    camera.position.set(Math.sin(el * 0.4) * 0.25 + state.pointer.x * 0.3, Math.cos(el * 0.3) * 0.15 + state.pointer.y * 0.2, CAM0 - GAP * pos);
    camera.rotation.z = Math.sin(t * 1.7) * 0.05 * (0.4 + bell);
    camera.fov = 48 + 30 * bell; // FOV punch during each transition = speed / warp feel
    camera.updateProjectionMatrix();
    shared.t = t; shared.pos = pos; shared.bell = bell;
    const i = Math.min(Math.floor(pos), SCENES - 2);
    shared.color.copy(PALETTE[i]).lerp(PALETTE[i + 1], pos - i);
  });
  return null;
}

// Neon rings the camera passes through. One draw call (instanced), colour follows the current world.
function Tunnel({ lite, shared }) {
  const inst = useRef(); const mat = useRef(); const grp = useRef();
  const count = lite ? 14 : 28;
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 6 - i * ((LAST + 22) / count));
      o.scale.setScalar(1 + (i % 3) * 0.18);
      o.updateMatrix();
      inst.current.setMatrixAt(i, o.matrix);
    }
    inst.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  useFrame(() => { mat.current.color.copy(shared.color); grp.current.rotation.z = shared.t * 0.5; });
  return (
    <group ref={grp}>
      <instancedMesh ref={inst} args={[null, null, count]} frustumCulled={false}>
        <torusGeometry args={[3.6, 0.025, 8, 72]} />
        <meshBasicMaterial ref={mat} transparent opacity={0.65} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Dust({ lite }) {
  const count = lite ? 500 : 1400;
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) { const ang = r() * Math.PI * 2; const rad = 1.5 + Math.sqrt(r()) * 11; a[i * 3] = Math.cos(ang) * rad; a[i * 3 + 1] = Math.sin(ang) * rad; a[i * 3 + 2] = 8 - r() * (LAST + 26); }
    return a;
  }, [count]);
  return (
    <points frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.07} color="#bfeee8" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

const World = ({ i, x = 0, y = 0, s = 1, children }) => <group position={[x, y, -i * GAP]} scale={s}>{children}</group>;

function QrWorld({ shared, lite }) {
  const g = useRef(); const mesh = useRef();
  const cells = useMemo(() => {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const out = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const corner = (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
      if (corner) {
        const lx = x < 7 ? x : x - (N - 7), ly = y < 7 ? y : y - (N - 7);
        if (lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)) out.push({ x, y, f: true, h: 0.5 });
      } else if (rnd() > 0.5) out.push({ x, y, f: false, h: 0.15 + rnd() * 0.45 });
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Object3D(); const c = new THREE.Color();
    cells.forEach((q, i) => {
      m.position.set(q.x - N / 2 + 0.5, N / 2 - q.y - 0.5, q.h / 2); m.scale.set(0.88, 0.88, q.h); m.updateMatrix();
      mesh.current.setMatrixAt(i, m.matrix); mesh.current.setColorAt(i, c.set(q.f ? '#f4bb3c' : '#2dbeaf'));
    });
    mesh.current.instanceMatrix.needsUpdate = true; mesh.current.instanceColor.needsUpdate = true;
  }, [cells]);
  useFrame((state) => {
    const { x, y } = state.pointer;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, x * 0.5 - 0.3 + shared.t * 0.9, 3, 0.016);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -y * 0.3 + 0.1, 3, 0.016);
    g.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.3;
  });
  return (
    <group ref={g} scale={lite ? 0.2 : 0.26}>
      <mesh position={[0, 0, -0.1]}><boxGeometry args={[N + 1.2, N + 1.2, 0.2]} /><meshStandardMaterial color="#0f1a22" roughness={0.7} /></mesh>
      <instancedMesh ref={mesh} args={[null, null, cells.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.4} metalness={0.1} emissiveIntensity={0.4} /></instancedMesh>
    </group>
  );
}

function ScanWorld({ shared }) {
  const g = useRef();
  useFrame((st) => { g.current.rotation.y = shared.t * 1.3 + st.clock.elapsedTime * 0.2; g.current.rotation.x = shared.t * 0.5; });
  return (
    <group ref={g}>
      <mesh><icosahedronGeometry args={[2.1, 1]} /><meshBasicMaterial color="#f4bb3c" wireframe transparent opacity={0.6} toneMapped={false} /></mesh>
      <mesh><sphereGeometry args={[1.05, 24, 24]} /><meshStandardMaterial color="#1a1206" emissive="#f4bb3c" emissiveIntensity={0.8} /></mesh>
      {[0, 1, 2].map((k) => <mesh key={k} rotation={[k * 1.05, k * 0.6, 0]}><torusGeometry args={[3, 0.03, 8, 64]} /><meshBasicMaterial color="#f4bb3c" toneMapped={false} /></mesh>)}
    </group>
  );
}

function AiWorld({ shared }) {
  const g = useRef();
  const pts = useMemo(() => Array.from({ length: 8 }, (_, i) => { const phi = Math.acos(1 - 2 * (i + 0.5) / 8), th = Math.PI * (1 + Math.sqrt(5)) * i; return [Math.cos(th) * Math.sin(phi) * 2.9, Math.sin(th) * Math.sin(phi) * 2.9, Math.cos(phi) * 2.9]; }), []);
  useFrame((st) => { g.current.rotation.y = shared.t * 1.1 + st.clock.elapsedTime * 0.25; g.current.rotation.z = shared.t * 0.6; });
  return (
    <group ref={g}>
      <mesh><icosahedronGeometry args={[1.1, 0]} /><meshStandardMaterial color="#1c0b0a" emissive="#f26c62" emissiveIntensity={0.9} flatShading /></mesh>
      {pts.map((p, i) => <mesh key={i} position={p} scale={0.5 + (i % 3) * 0.2}><octahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color="#1c0b0a" emissive="#f26c62" emissiveIntensity={0.7} flatShading /></mesh>)}
    </group>
  );
}

function FlowWorld({ shared }) {
  const g = useRef();
  useFrame((st) => { g.current.rotation.x = shared.t * 0.9 + st.clock.elapsedTime * 0.2; g.current.rotation.y = shared.t * 1.2; });
  return <mesh ref={g}><torusKnotGeometry args={[1.8, 0.42, 140, 16]} /><meshStandardMaterial color="#0a1624" emissive="#5aa9ff" emissiveIntensity={0.85} roughness={0.3} metalness={0.4} /></mesh>;
}

function PortalWorld({ shared }) {
  const rings = useRef([]);
  useFrame((st) => {
    const el = st.clock.elapsedTime;
    rings.current.forEach((r, k) => { if (r) { r.rotation.x = el * (0.2 + k * 0.1) + shared.t; r.rotation.y = el * (0.15 + k * 0.08); } });
  });
  return (
    <group>
      {[0, 1, 2, 3].map((k) => <mesh key={k} ref={(m) => (rings.current[k] = m)}><torusGeometry args={[1.3 + k * 0.85, 0.05, 8, 96]} /><meshBasicMaterial color={k % 2 ? '#f4bb3c' : '#2dbeaf'} toneMapped={false} /></mesh>)}
      <mesh><sphereGeometry args={[0.9, 32, 32]} /><meshStandardMaterial color="#04110f" emissive="#2dbeaf" emissiveIntensity={1.1} /></mesh>
    </group>
  );
}

export default function DiveScene({ master, lite }) {
  const shared = useRef({ t: 0, pos: 0, bell: 0, color: new THREE.Color('#2dbeaf') }).current;
  const wrap = useRef();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  const hx = lite ? 0 : 2.6; const hy = lite ? 1.9 : 0; const s = lite ? 0.75 : 1;

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas dpr={lite ? [1, 1.25] : [1, 1.6]} frameloop={visible ? 'always' : 'never'} camera={{ fov: 48, near: 0.1, far: 70, position: [0, 0, CAM0] }} gl={{ alpha: true, antialias: !lite, powerPreference: 'high-performance' }}>
        <fog attach="fog" args={['#070d12', 12, 46]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 8]} intensity={1.2} />
        <Rig master={master} shared={shared} />
        <Tunnel lite={lite} shared={shared} />
        <Dust lite={lite} />
        <World i={0} x={hx} y={hy} s={s}><QrWorld shared={shared} lite={lite} /></World>
        <World i={1} y={lite ? 1.6 : 0} s={s}><ScanWorld shared={shared} /></World>
        <World i={2} y={lite ? 1.6 : 0} s={s}><AiWorld shared={shared} /></World>
        <World i={3} y={lite ? 1.6 : 0} s={s}><FlowWorld shared={shared} /></World>
        <World i={4} s={lite ? 0.8 : 1}><PortalWorld shared={shared} /></World>
      </Canvas>
    </div>
  );
}
