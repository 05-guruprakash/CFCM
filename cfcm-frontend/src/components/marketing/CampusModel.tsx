import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, Grid, Html, OrbitControls } from '@react-three/drei'
import type * as THREE from 'three'

const BLD = [
  { name: 'Block A', floors: 3, x: -4.5 },
  { name: 'Science Block', floors: 2, x: 0 },
  { name: 'Technology Block', floors: 4, x: 4.5 },
]

function Tower({ name, floors, x }: { name: string; floors: number; x: number }) {
  const g = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => { g.current.position.y = Math.sin(clock.elapsedTime * 0.8 + x) * 0.08 })
  return (
    <group position={[x, 0, 0]} ref={g}>
      {Array.from({ length: floors }).map((_, f) => (
        <mesh key={f} position={[0, f * 0.9 + 0.45, 0]}>
          <boxGeometry args={[3, 0.8, 3]} />
          <meshStandardMaterial color="#050505" transparent opacity={0.8} />
          <Edges color="#ffffff" />
        </mesh>
      ))}
      <Html position={[0, floors * 0.9 + 0.6, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
        <div className="border border-white/30 bg-black/70 px-2.5 py-1 font-mono text-[10px] tracking-widest whitespace-nowrap text-white uppercase">{name}</div>
      </Html>
    </group>
  )
}

export default function CampusModel({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas dpr={[1, 2]} camera={{ position: [10, 7, 12], fov: 38 }}>
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 14, 34]} />
        <ambientLight intensity={0.7} />
        <pointLight position={[6, 10, 6]} intensity={90} />
        {BLD.map((b) => <Tower key={b.name} {...b} />)}
        <Grid position={[0, -0.01, 0]} infiniteGrid cellSize={0.8} sectionSize={4} cellColor="#2c2c2c" sectionColor="#6a6a6a" fadeDistance={28} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={0.8} maxPolarAngle={1.4} />
      </Canvas>
    </div>
  )
}