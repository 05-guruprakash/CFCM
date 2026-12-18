import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ChatCircleDotsIcon, PaperPlaneTiltIcon, XIcon } from '@phosphor-icons/react'
import { allClassrooms } from '@/api/campus'
import { availableClassrooms } from '@/api/classrooms'
import { askAssistant, type ChatMsg } from '@/api/assistant'
import { useAuth } from '@/hooks/useAuth'

const SUGGEST = ['Which rooms are free now?', 'Biggest free room?', 'How do I book a room?']

function nowWindow() {
  const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
  const [h, m] = t.split(':').map(Number)
  const end = h * 60 + m + 50
  const endTime = end >= 1440 ? '23:59' : `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
  return { startTime: t, endTime }
}

export default function Assistant() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  const qc = useQueryClient()

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, busy, open])

  // Fetched on demand (and cached) so the first question never runs before the data arrives.
  // Needs a signed-in user: the API requires a token.
  const buildContext = async () => {
    if (!user) return `Signed-in role: guest. No room data is available because the user is not logged in.`
    const rooms = await qc.fetchQuery({ queryKey: ['campusRooms'], queryFn: allClassrooms, staleTime: 60_000 }).catch(() => null)
    const free = await qc.fetchQuery({ queryKey: ['assistantFree'], queryFn: () => availableClassrooms(nowWindow()), staleTime: 30_000 }).catch(() => null)
    if (!rooms) return `Signed-in role: ${user.role}. Room data could not be loaded.`
    const freeIds = new Set((free ?? []).map((r) => r.id))
    const lines = rooms.slice(0, 150).map((r) => {
      const st = r.status === 'UNDER_MAINTENANCE' ? 'under maintenance' : !free ? 'availability unknown' : freeIds.has(r.id) ? 'FREE now' : 'in use now'
      return `Room ${r.name} | ${r.building.name} | floor ${r.floor} | ${r.capacity} seats | ${r.facilities.map((f) => f.name).join(', ') || 'no facilities listed'} | ${st}`
    })
    return `Current time (IST): ${nowWindow().startTime}. Signed-in role: ${user.role}.\n${lines.join('\n')}`
  }

  const send = async (q: string) => {
    const content = q.trim()
    if (!content || busy) return
    const next: ChatMsg[] = [...msgs, { role: 'user', content }]
    setMsgs(next); setText(''); setBusy(true)
    try {
      const reply = await askAssistant(next, await buildContext())
      setMsgs([...next, { role: 'assistant', content: reply }])
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: e instanceof Error ? e.message : 'Something went wrong.' }])
    } finally { setBusy(false) }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); send(text) }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="fixed right-4 bottom-36 z-50 flex h-[min(520px,70vh)] w-[min(380px,calc(100vw-2rem))] flex-col border bg-background shadow-2xl md:bottom-24 md:right-6"
          >
            <div className="flex items-center justify-between border-b px-4 py-3">
              <div>
                <p className="font-heading text-xs font-bold tracking-widest uppercase">CFCM Assistant</p>
                <p className="font-mono text-[10px] text-muted-foreground uppercase">Find rooms · ask anything</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-muted-foreground hover:text-foreground"><XIcon className="size-5" /></button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {msgs.length === 0 && (
                <div className="space-y-3">
                  <p className="text-muted-foreground">Hi{user ? `, ${user.name.split(' ')[0]}` : ''}. Ask me to find a room or explain how things work.</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGEST.map((s) => (
                      <button key={s} onClick={() => send(s)} className="border px-2.5 py-1.5 font-mono text-[11px] hover:bg-foreground hover:text-background">{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <p className={`max-w-[85%] px-3 py-2 whitespace-pre-wrap ${m.role === 'user' ? 'bg-foreground text-background' : 'border'}`}>{m.content}</p>
                </div>
              ))}
              {busy && <p className="animate-pulse font-mono text-[11px] text-muted-foreground uppercase">Thinking...</p>}
              <div ref={end} />
            </div>

            <form onSubmit={submit} className="flex items-center gap-2 border-t p-2">
              <input
                value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about rooms, booking..."
                className="h-9 flex-1 bg-transparent px-2 text-sm outline-none"
              />
              <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="grid size-9 place-items-center bg-foreground text-background disabled:opacity-40">
                <PaperPlaneTiltIcon weight="fill" className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
        onClick={() => setOpen(!open)} aria-label="Open assistant"
        className="fixed right-4 bottom-20 z-50 grid size-12 place-items-center bg-foreground text-background shadow-2xl md:right-6 md:bottom-6"
      >
        {open ? <XIcon className="size-5" /> : <ChatCircleDotsIcon weight="fill" className="size-6" />}
      </motion.button>
    </>
  )
}