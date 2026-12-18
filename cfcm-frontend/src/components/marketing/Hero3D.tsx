import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, Grid } from '@react-three/drei'
import * as THREE from 'three'

function Slab({ i }: { i: number }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    ref.current.position.y = i * 0.75 + Math.sin(clock.elapsedTime * 0.9 + i * 0.7) * 0.12
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[3, 0.5, 3]} />
        <meshStandardMaterial color="#050505" transparent opacity={0.75} />
        <Edges color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 1.51]}>
        <planeGeometry args={[2.4, 0.18]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

function Tower() {
  const g = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.Mesh>(null!)
  useFrame((_, dt) => {
    g.current.rotation.y += dt * 0.25
    ring.current.rotation.z += dt * 0.4
  })
  return (
    <>
      <group ref={g} position={[0, 0.5, 0]}>
        {Array.from({ length: 7 }).map((_, i) => <Slab key={i} i={i} />)}
      </group>
      <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0]} position={[0, 2.6, 0]}>
        <torusGeometry args={[4.2, 0.012, 8, 120]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </>
  )
}

export default function Hero3D() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [8, 5, 9], fov: 38 }}>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 12, 30]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 8, 6]} intensity={80} />
      <Tower />
      <Grid
        position={[0, -0.2, 0]}
        infiniteGrid
        cellSize={0.8}
        sectionSize={4}
        cellColor="#333333"
        sectionColor="#777777"
        fadeDistance={26}
      />
    </Canvas>
  )
}