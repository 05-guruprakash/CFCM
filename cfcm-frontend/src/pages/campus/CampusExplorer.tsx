import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Edges, Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useQuery } from '@tanstack/react-query'
import { useTheme } from 'next-themes'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeftIcon, ChairIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { allClassrooms } from '@/api/campus'
import { availableClassrooms } from '@/api/classrooms'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { errorMessage } from '@/lib/utils'
import type { ApiClassroom } from '@/types'

/* ------------------------------- constants ------------------------------- */
type V3 = [number, number, number]
type Status = 'free' | 'busy' | 'maint'
type Stage = { kind: 'campus' } | { kind: 'building'; id: string } | { kind: 'room'; id: string }
interface Bld { id: string; name: string; minFloor: number; floors: number; rooms: ApiClassroom[] }

const STATUS_COLOR: Record<Status, string> = { free: '#10b981', busy: '#f43f5e', maint: '#94a3b8' }
const PALETTE = ['#6366f1', '#14b8a6', '#d946ef', '#f59e0b', '#0ea5e9']
const FLOOR_H = 1.2
const EXP_H = 2.4
const COLS = 6

const smooth = (dt: number) => 1 - Math.pow(0.001, dt)
const bx = (i: number, n: number) => (i - (n - 1) / 2) * 8

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0) / 4294967295
}

const roomRows = (cap: number) => Math.min(10, Math.max(3, Math.ceil(cap / 12)))
const roomDepth = (rows: number) => rows * 1.6 + 3
const seatPos = (r: number, c: number, rows: number): [number, number] => [
  (c - (COLS - 1) / 2) * 1.7 + (c >= COLS / 2 ? 0.5 : -0.5),
  -roomDepth(rows) / 2 + 3.2 + r * 1.6,
]

function nowWindow() {
  const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
  const [h, m] = t.split(':').map(Number)
  const end = h * 60 + m + 50
  const endTime = end >= 1440 ? '23:59' : `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
  return { startTime: t, endTime }
}

/* ------------------------------ camera rig ------------------------------- */
function Rig({ pos, look, k }: { pos: V3; look: V3; k: string }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null
  const t = useRef(0)
  const p = useMemo(() => new THREE.Vector3(), [])
  const l = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => { t.current = 0 }, [k])

  useFrame((_, dt) => {
    if (t.current > 2.2) return // after the fly-in, hand control back to the user
    t.current += dt
    const a = 1 - Math.pow(0.02, dt)
    camera.position.lerp(p.set(...pos), a)
    if (controls) { controls.target.lerp(l.set(...look), a); controls.update() }
  })
  return null
}

/* ------------------------------- building -------------------------------- */
function Floor({ f, color, expanded }: { f: number; color: string; expanded: boolean }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame((_, dt) => {
    const k = smooth(dt)
    const ty = expanded ? f * EXP_H + 0.09 : f * FLOOR_H + 0.55
    const ts = expanded ? 0.16 : 1
    ref.current.position.y += (ty - ref.current.position.y) * k
    ref.current.scale.y += (ts - ref.current.scale.y) * k
    const m = ref.current.material as THREE.MeshStandardMaterial
    m.opacity += ((expanded ? 0.55 : 1) - m.opacity) * k
  })
  return (
    <mesh ref={ref} position={[0, f * FLOOR_H + 0.55, 0]} castShadow receiveShadow>
      <boxGeometry args={[5, 1.1, 5]} />
      <meshStandardMaterial color={color} transparent roughness={0.45} metalness={0.05} />
      <Edges color="white" threshold={15} />
    </mesh>
  )
}

function RoomBox({ r, pos, status, onPick }: { r: ApiClassroom; pos: V3; status: Status; onPick: () => void }) {
  const g = useRef<THREE.Group>(null!)
  const [h, setH] = useState(false)
  useFrame((_, dt) => {
    const k = smooth(dt)
    const s = h ? 1.15 : 1
    g.current.scale.x += (s - g.current.scale.x) * k
    g.current.scale.y += (s - g.current.scale.y) * k
    g.current.scale.z += (s - g.current.scale.z) * k
  })
  const c = STATUS_COLOR[status]
  return (
    <group
      ref={g}
      position={pos}
      scale={0.001}
      onPointerOver={(e) => { e.stopPropagation(); setH(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setH(false); document.body.style.cursor = 'auto' }}
      onClick={(e) => { e.stopPropagation(); onPick() }}
    >
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.3, 0.8, 1.3]} />
        <meshStandardMaterial color={c} emissive={c} emissiveIntensity={h ? 0.55 : 0.15} />
      </mesh>
      <Html position={[0, 1.15, 0]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <div className="rounded-full border bg-background/90 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-foreground shadow">
          {r.name}
        </div>
      </Html>
    </group>
  )
}

function BuildingMesh({ b, i, n, stage, statusOf, onOpen, onRoom }: {
  b: Bld; i: number; n: number; stage: Stage
  statusOf: (r: ApiClassroom) => Status
  onOpen: () => void; onRoom: (id: string) => void
}) {
  const inner = useRef<THREE.Group>(null!)
  const [hover, setHover] = useState(false)
  const selected = stage.kind === 'building' && stage.id === b.id
  const campus = stage.kind === 'campus'
  const hidden = !campus && !selected
  const color = PALETTE[i % PALETTE.length]
  const freeCount = b.rooms.filter((r) => statusOf(r) === 'free').length

  useFrame((_, dt) => {
    const t = hover && campus ? 0.35 : 0
    inner.current.position.y += (t - inner.current.position.y) * smooth(dt)
  })

  const byFloor = useMemo(() => {
    const m = new Map<number, ApiClassroom[]>()
    b.rooms.forEach((r) => m.set(r.floor - b.minFloor, [...(m.get(r.floor - b.minFloor) ?? []), r]))
    return m
  }, [b])

  return (
    <group position={[bx(i, n), 0, 0]} visible={!hidden}>
      <group
        ref={inner}
        onPointerOver={(e) => { if (!campus) return; e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto' }}
        onClick={(e) => { if (!campus) return; e.stopPropagation(); onOpen() }}
      >
        {Array.from({ length: b.floors }).map((_, f) => (
          <Floor key={f} f={f} color={color} expanded={selected} />
        ))}

        {selected &&
          [...byFloor.entries()].flatMap(([f, rooms]) =>
            rooms.map((r, idx) => {
              const rowsCount = Math.ceil(rooms.length / 3)
              const col = idx % 3
              const row = Math.floor(idx / 3)
              const pos: V3 = [(col - 1) * 1.6, f * EXP_H + 0.18, (row - (rowsCount - 1) / 2) * 1.6]
              return <RoomBox key={r.id} r={r} pos={pos} status={statusOf(r)} onPick={() => onRoom(r.id)} />
            })
          )}

        {campus && (
          <Html position={[0, b.floors * FLOOR_H + 1, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
            <div className="rounded-2xl border bg-background/90 px-3 py-1.5 text-center shadow-lg backdrop-blur">
              <p className="text-sm font-semibold whitespace-nowrap text-foreground">{b.name}</p>
              <p className="text-[11px] whitespace-nowrap text-emerald-600">{freeCount}/{b.rooms.length} free now</p>
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}

/* -------------------------------- interior ------------------------------- */
function Bench({ pos, state, tag, onClick }: {
  pos: [number, number]; state: 'free' | 'taken' | 'sel'; tag: string; onClick: () => void
}) {
  const g = useRef<THREE.Group>(null!)
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  const [h, setH] = useState(false)

  useFrame(({ clock }, dt) => {
    const k = smooth(dt)
    const ty = state === 'sel' ? 0.3 : h && state === 'free' ? 0.12 : 0
    g.current.position.y += (ty - g.current.position.y) * k
    if (mat.current) {
      mat.current.emissiveIntensity =
        state === 'sel' ? 0.55 + 0.3 * Math.sin(clock.elapsedTime * 4) : h && state === 'free' ? 0.4 : 0.05
    }
  })

  const color = state === 'sel' ? '#f59e0b' : state === 'taken' ? '#475569' : '#818cf8'
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <group
        ref={g}
        onPointerOver={(e) => { e.stopPropagation(); setH(true); if (state !== 'taken') document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setH(false); document.body.style.cursor = 'auto' }}
        onClick={(e) => { e.stopPropagation(); onClick() }}
      >
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[1.35, 0.1, 0.55]} />
          <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={0.05} roughness={0.4} />
        </mesh>
        {[-0.6, 0.6].map((x) => (
          <mesh key={x} position={[x, 0.4, 0]} castShadow>
            <boxGeometry args={[0.08, 0.8, 0.5]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
        <mesh position={[0, 0.45, 0.55]} castShadow>
          <boxGeometry args={[1.1, 0.08, 0.4]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
        {state === 'sel' && (
          <Html position={[0, 1.5, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
            <div className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-lg">{tag}</div>
          </Html>
        )}
      </group>
    </group>
  )
}

function Interior({ room, rows, seat, takenOf, onSeat }: {
  room: ApiClassroom; rows: number
  seat: { r: number; c: number } | null
  takenOf: (r: number, c: number) => boolean
  onSeat: (r: number, c: number) => void
}) {
  const w = COLS * 1.7 + 2.6
  const d = roomDepth(rows)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#c7c9e6" />
      </mesh>
      <mesh position={[0, 2, -d / 2]}>
        <boxGeometry args={[w, 4, 0.2]} />
        <meshStandardMaterial color="#e6e7f5" />
      </mesh>
      {[-w / 2, w / 2].map((x) => (
        <mesh key={x} position={[x, 2, 0]}>
          <boxGeometry args={[0.2, 4, d]} />
          <meshStandardMaterial color="#e6e7f5" transparent opacity={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, -d / 2 + 0.15]}>
        <boxGeometry args={[Math.min(8, w - 2), 2, 0.1]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <Html position={[0, 2.2, -d / 2 + 0.3]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <span className="text-xs font-semibold tracking-[0.3em] text-white/70">BOARD</span>
      </Html>
      <mesh position={[0, 0.4, -d / 2 + 1.3]} castShadow>
        <boxGeometry args={[2.2, 0.8, 0.8]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>

      {Array.from({ length: rows }).flatMap((_, r) =>
        Array.from({ length: COLS }).map((__, c) => {
          const taken = takenOf(r, c)
          const isSel = seat?.r === r && seat?.c === c
          return (
            <Bench
              key={`${room.id}-${r}-${c}`}
              pos={seatPos(r, c, rows)}
              state={isSel ? 'sel' : taken ? 'taken' : 'free'}
              tag={`Row ${r + 1} · Bench ${c + 1}`}
              onClick={() => (taken ? toast.error('That bench is already taken') : onSeat(r, c))}
            />
          )
        })
      )}
    </group>
  )
}

/* --------------------------------- page ---------------------------------- */
export default function CampusExplorer() {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  const [stage, setStage] = useState<Stage>({ kind: 'campus' })
  const [seat, setSeat] = useState<{ r: number; c: number } | null>(null)
  const [q, setQ] = useState('')

  const rooms = useQuery({ queryKey: ['campusRooms'], queryFn: allClassrooms })
  const free = useQuery({
    queryKey: ['campusFree'],
    queryFn: () => availableClassrooms(nowWindow()),
    refetchInterval: 60_000,
    retry: false,
  })

  const freeIds = useMemo(() => new Set((free.data ?? []).map((r) => r.id)), [free.data])
  const statusOf = (r: ApiClassroom): Status =>
    r.status === 'UNDER_MAINTENANCE' ? 'maint' : freeIds.has(r.id) ? 'free' : 'busy'

  const buildings = useMemo<Bld[]>(() => {
    const m = new Map<string, ApiClassroom[]>()
    ;(rooms.data ?? []).forEach((r) => m.set(r.building.id, [...(m.get(r.building.id) ?? []), r]))
    return [...m.values()].map((list) => {
      const fl = list.map((r) => r.floor)
      const minFloor = Math.min(...fl)
      return { id: list[0].building.id, name: list[0].building.name, minFloor, floors: Math.max(...fl) - minFloor + 1, rooms: list }
    })
  }, [rooms.data])

  const room = stage.kind === 'room' ? rooms.data?.find((r) => r.id === stage.id) : undefined
  const building =
    stage.kind === 'building'
      ? buildings.find((b) => b.id === stage.id)
      : room
        ? buildings.find((b) => b.id === room.building.id)
        : undefined

  const rows = room ? roomRows(room.capacity) : 5
  const takenOf = (r: number, c: number) => (room ? hash(`${room.id}:${r}:${c}`) < 0.28 : false)

  const freeSeats = useMemo(() => {
    if (!room) return 0
    let n = 0
    for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) if (hash(`${room.id}:${r}:${c}`) >= 0.28) n++
    return n
  }, [room, rows])

  const target = useMemo<{ pos: V3; look: V3 }>(() => {
    const n = buildings.length || 1
    if (stage.kind === 'building' && building) {
      const x = bx(buildings.indexOf(building), n)
      return { pos: [x, building.floors * EXP_H * 0.5 + 5, 14], look: [x, building.floors * EXP_H * 0.45, 0] }
    }
    if (stage.kind === 'room' && room) {
      if (seat) {
        const [sx, sz] = seatPos(seat.r, seat.c, rows)
        return { pos: [sx * 0.6, 3.2, sz + 4.6], look: [sx, 0.6, sz] }
      }
      return { pos: [0, rows * 0.9 + 4, roomDepth(rows) / 2 + 6], look: [0, 0.5, 0] }
    }
    return { pos: [0, 10 + n, 17 + n * 1.5], look: [0, 1.5, 0] }
  }, [stage, building, buildings, room, seat, rows])

  const camKey = `${stage.kind}:${'id' in stage ? stage.id : ''}:${seat ? `${seat.r}-${seat.c}` : ''}:${buildings.length}`

  const goBack = () => {
    setSeat(null)
    if (stage.kind === 'room' && building) setStage({ kind: 'building', id: building.id })
    else setStage({ kind: 'campus' })
  }

  const openRoom = (id: string) => { setSeat(null); setStage({ kind: 'room', id }) }

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    const text = q.trim().toLowerCase()
    if (!text) return

    if (stage.kind === 'room') {
      const m = /(\d+)\D+(\d+)/.exec(text)
      if (!m) return toast.error('Try "3 2" for row 3, bench 2')
      const r = Number(m[1]) - 1
      const c = Number(m[2]) - 1
      if (r < 0 || r >= rows || c < 0 || c >= COLS) return toast.error(`This room has rows 1-${rows} and benches 1-${COLS}`)
      if (takenOf(r, c)) return toast.error(`Row ${r + 1}, bench ${c + 1} is taken`)
      setSeat({ r, c })
      return
    }

    const hit = (rooms.data ?? []).find((r) => r.name.toLowerCase() === text) ?? (rooms.data ?? []).find((r) => r.name.toLowerCase().includes(text))
    if (!hit) return toast.error(`No room matches "${q}"`)
    openRoom(hit.id)
  }

  const crumbs = [
    { label: 'Campus', go: () => { setSeat(null); setStage({ kind: 'campus' }) }, on: true },
    ...(building ? [{ label: building.name, go: () => { setSeat(null); setStage({ kind: 'building', id: building.id }) }, on: stage.kind === 'room' }] : []),
    ...(room ? [{ label: `Room ${room.name}`, go: () => {}, on: false }] : []),
  ]

  const hint =
    stage.kind === 'campus' ? 'Click a building to step inside' :
    stage.kind === 'building' ? 'Floors are split open. Click a room to enter' :
    'Click a bench, or type "row bench" above'

  return (
    <>
      <PageHeader title="Campus 3D" description="Explore buildings, walk into a room, pick your bench" />

      {rooms.isError && <p className="mb-3 text-sm text-destructive">{errorMessage(rooms.error)}</p>}

      <div className="relative h-[calc(100vh-13rem)] min-h-[540px] overflow-hidden rounded-3xl border bg-card">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 14, 26], fov: 42 }}>
          <color attach="background" args={[dark ? '#0b0d17' : '#eef0fb']} />
          <fog attach="fog" args={[dark ? '#0b0d17' : '#eef0fb', 30, 70]} />
          <ambientLight intensity={dark ? 0.55 : 0.8} />
          <directionalLight
            position={[10, 18, 8]}
            intensity={dark ? 1.1 : 1.5}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-24}
            shadow-camera-right={24}
            shadow-camera-top={24}
            shadow-camera-bottom={-24}
          />
          <pointLight position={[-10, 6, 10]} intensity={dark ? 60 : 20} color="#818cf8" />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[120, 120]} />
            <meshStandardMaterial color={dark ? '#12142a' : '#dfe2f6'} />
          </mesh>
          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={50} blur={2.4} far={10} />

          {buildings.map((b, i) => (
            <BuildingMesh
              key={b.id}
              b={b}
              i={i}
              n={buildings.length}
              stage={stage}
              statusOf={statusOf}
              onOpen={() => setStage({ kind: 'building', id: b.id })}
              onRoom={openRoom}
            />
          ))}

          {room && <Interior room={room} rows={rows} seat={seat} takenOf={takenOf} onSeat={(r, c) => setSeat({ r, c })} />}

          <OrbitControls makeDefault enableDamping maxPolarAngle={Math.PI / 2.05} minDistance={3} maxDistance={55} />
          <Rig pos={target.pos} look={target.look} k={camKey} />
        </Canvas>

        {/* top-left: breadcrumb + back */}
        <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap items-center gap-2">
          <AnimatePresence>
            {stage.kind !== 'campus' && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="pointer-events-auto">
                <Button size="icon" variant="outline" onClick={goBack} aria-label="Back" className="bg-background/80 backdrop-blur">
                  <ArrowLeftIcon weight="bold" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border bg-background/80 px-3 py-2 text-sm backdrop-blur">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1">
                {i > 0 && <span className="text-muted-foreground">/</span>}
                <button disabled={!c.on} onClick={c.go} className={c.on ? 'text-muted-foreground hover:text-foreground' : 'font-medium'}>
                  {c.label}
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* top-right: legend */}
        <div className="pointer-events-none absolute top-4 right-4 hidden rounded-xl border bg-background/80 px-3 py-2 text-xs backdrop-blur sm:block">
          {stage.kind === 'room' ? (
            <div className="space-y-1.5">
              <p className="flex items-center gap-2"><i className="size-2.5 rounded bg-indigo-400" /> Free bench</p>
              <p className="flex items-center gap-2"><i className="size-2.5 rounded bg-slate-500" /> Taken</p>
              <p className="flex items-center gap-2"><i className="size-2.5 rounded bg-amber-500" /> Your pick</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-emerald-500" /> Free now</p>
              <p className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-rose-500" /> In use</p>
              <p className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-slate-400" /> Maintenance</p>
            </div>
          )}
        </div>

        {/* bottom: search + info */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center gap-3">
          <AnimatePresence mode="wait">
            {room && (
              <motion.div
                key={`${room.id}-${seat?.r}-${seat?.c}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border bg-background/90 px-5 py-3 text-sm shadow-xl backdrop-blur"
              >
                <span className="font-semibold">Room {room.name}</span>
                <span className="text-muted-foreground">{room.building.name} · Floor {room.floor} · {room.capacity} seats</span>
                <span className="text-muted-foreground">{freeSeats} benches free</span>
                {seat && (
                  <>
                    <span className="flex items-center gap-1.5 font-medium text-amber-600">
                      <ChairIcon weight="fill" className="size-4" /> Row {seat.r + 1} · Bench {seat.c + 1}
                    </span>
                    <Button size="sm" onClick={() => toast.success(`Bench selected: Row ${seat.r + 1}, Bench ${seat.c + 1} (preview only, not saved yet)`)}>
                      Hold this bench
                    </Button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={onSearch} className="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl border bg-background/90 p-1.5 shadow-xl backdrop-blur">
            <MagnifyingGlassIcon className="ml-3 size-5 shrink-0 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={stage.kind === 'room' ? 'Row & bench, e.g. 3 2' : 'Jump to a room, e.g. 204'}
              className="h-9 border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
            <Button type="submit" size="sm">Go</Button>
          </form>
          <p className="text-[11px] text-muted-foreground">{hint} · drag to orbit · scroll to zoom</p>
        </div>

        {rooms.isLoading && (
          <div className="absolute inset-0 grid place-items-center bg-background/60 text-sm text-muted-foreground backdrop-blur-sm">Loading campus…</div>
        )}
      </div>
    </>
  )
}