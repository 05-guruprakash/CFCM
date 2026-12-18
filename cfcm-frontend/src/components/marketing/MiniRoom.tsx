import type * as THREE from 'three'
import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, Html, OrbitControls } from '@react-three/drei'
import { useTheme } from 'next-themes'

const smooth = (dt: number) => 1 - Math.pow(0.001, dt)

interface Th { fg: string; fill: string; mid: string }

function Desk({ x, z, state, delay, th, label, onClick }: {
  x: number; z: number; state: 'free' | 'taken' | 'sel'; delay: number; th: Th; label: string; onClick: () => void
}) {
  const g = useRef<THREE.Group>(null!)
  const t0 = useRef<number | null>(null)
  const [h, setH] = useState(false)
  useFrame(({ clock }, dt) => {
    if (t0.current === null) t0.current = clock.elapsedTime
    const a = Math.min(1, Math.max(0, (clock.elapsedTime - t0.current - delay) / 0.5))
    g.current.scale.setScalar(Math.max(0.001, 1 - Math.pow(1 - a, 3)))
    const ty = state === 'sel' ? 0.3 : h && state === 'free' ? 0.12 : 0
    g.current.position.y += (ty - g.current.position.y) * smooth(dt)
  })
  const top = state === 'sel' ? th.fg : state === 'taken' ? th.mid : th.fill
  return (
    <group position={[x, 0, z]}>
      <group
        ref={g}
        scale={0.001}
        onPointerOver={(e) => { e.stopPropagation(); setH(true); if (state !== 'taken') document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setH(false); document.body.style.cursor = 'auto' }}
        onClick={(e) => { e.stopPropagation(); onClick() }}
      >
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[1.1, 0.08, 0.5]} />
          <meshStandardMaterial color={top} emissive={th.fg} emissiveIntensity={state === 'sel' ? 0.9 : h && state === 'free' ? 0.4 : 0} />
          {state !== 'taken' && <Edges color={th.fg} />}
        </mesh>
        {[-0.5, 0.5].map((dx) => (
          <mesh key={dx} position={[dx, 0.35, 0]}>
            <boxGeometry args={[0.05, 0.7, 0.4]} />
            <meshStandardMaterial color={th.mid} />
          </mesh>
        ))}
        {state === 'sel' && (
          <Html position={[0, 1.4, 0]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
            <div className="bg-foreground px-2 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap text-background uppercase">{label}</div>
          </Html>
        )}
      </group>
    </group>
  )
}

/** Small 3D classroom. `interactive` lets the user click benches. */
export default function MiniRoom({ rows = 5, cols = 6, interactive = false, className, onPick }: {
  rows?: number; cols?: number; interactive?: boolean; className?: string; onPick?: (label: string | null) => void
}) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme !== 'light'
  const th: Th = dark ? { fg: '#ffffff', fill: '#0a0a0a', mid: '#3a3a3a' } : { fg: '#0a0a0a', fill: '#f2f2f2', mid: '#b5b5b5' }
  const bg = dark ? '#050505' : '#f6f6f6'
  const [sel, setSel] = useState<string | null>(null)
  const w = cols * 1.5 + 1
  const d = rows * 1.5 + 2

  return (
    <div className={className}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, rows * 0.9 + 3, d * 0.9 + 3], fov: 40 }}>
        <color attach="background" args={[bg]} />
        <ambientLight intensity={dark ? 0.6 : 1} />
        <pointLight position={[0, 8, 4]} intensity={dark ? 80 : 30} />
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w, d]} />
            <meshStandardMaterial color={th.fill} />
            <Edges color={th.fg} />
          </mesh>
          <mesh position={[0, 1.5, -d / 2]}>
            <boxGeometry args={[w, 3, 0.1]} />
            <meshStandardMaterial color={th.fill} transparent opacity={0.6} />
            <Edges color={th.fg} />
          </mesh>
          <mesh position={[0, 1.7, -d / 2 + 0.08]}>
            <boxGeometry args={[Math.min(6, w - 1), 1.3, 0.05]} />
            <meshStandardMaterial color="#000" emissive={th.fg} emissiveIntensity={0.1} />
            <Edges color={th.fg} />
          </mesh>
          {Array.from({ length: rows }).flatMap((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const id = `${r}-${c}`
              const taken = (r * 7 + c * 3) % 5 === 0
              const label = `Row ${r + 1} · Bench ${c + 1}`
              return (
                <Desk
                  key={id}
                  x={(c - (cols - 1) / 2) * 1.5}
                  z={-d / 2 + 2.6 + r * 1.5}
                  state={sel === id ? 'sel' : taken ? 'taken' : 'free'}
                  delay={(r * cols + c) * 0.02}
                  th={th}
                  label={label}
                  onClick={() => {
                    if (!interactive || taken) return
                    const next = sel === id ? null : id
                    setSel(next)
                    onPick?.(next ? label : null)
                  }}
                />
              )
            })
          )}
        </group>
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={!sel} autoRotateSpeed={0.9} minPolarAngle={0.6} maxPolarAngle={1.35} />
      </Canvas>
    </div>
  )
}