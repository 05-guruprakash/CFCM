export interface ChatMsg { role: 'user' | 'assistant'; content: string }

const KEY = import.meta.env.VITE_AI_API_KEY as string | undefined
const ENV_MODEL = import.meta.env.VITE_AI_MODEL as string | undefined

// Tried in order. The first one your Groq key can use is remembered.
const MODELS = [
  ...(ENV_MODEL ? [ENV_MODEL] : []),
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
]
let working: string | null = null

const SYSTEM = `You are the CFCM assistant, built into a campus classroom and facility manager.
Help people find free classrooms, understand how the app works, and answer campus questions.
Rules:
- Use ONLY the campus data provided below for rooms. If the data is missing or does not cover the question, say so. Never invent rooms, times or seats.
- Be brief: 1-4 short sentences or a short list. Plain text, no markdown headings.
- When suggesting a room give name, building, floor, capacity.
- You cannot book rooms yourself. To book: class reps open Find Classroom, pick a period, then tap Book (booking is only open inside the booking window). Everyone can open Campus 3D to explore buildings and pick a bench.
- Staff report and fix issues under Maintenance; reps report issues under Report Issue.`

async function call(model: string, history: ChatMsg[], context: string) {
  const body: Record<string, unknown> = {
    model,
    max_completion_tokens: 800,
    temperature: 0.3,
    messages: [
      { role: 'system', content: `${SYSTEM}\n\nCAMPUS DATA (live):\n${context || 'No room data available for this user.'}` },
      ...history.slice(-12),
    ],
  }
  if (model.startsWith('openai/gpt-oss')) { body.reasoning_effort = 'low'; body.include_reasoning = false }
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
  })
  const j = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, j }
}

export async function askAssistant(history: ChatMsg[], context: string): Promise<string> {
  if (!KEY) throw new Error('Assistant key missing. Add VITE_AI_API_KEY to your .env and restart the dev server.')
  const order = working ? [working] : MODELS
  let lastErr = 'Assistant error'
  for (const m of order) {
    const { ok, status, j } = await call(m, history, context)
    if (ok) {
      working = m
      return j.choices?.[0]?.message?.content?.trim() || 'Sorry, I have no answer for that.'
    }
    lastErr = j?.error?.message ?? `Assistant error (${status})`
    if (working) working = null // remembered model stopped working, retry the full list next time
    const modelProblem = status === 404 || /does not exist|do not have access|decommissioned|not found/i.test(lastErr)
    if (!modelProblem) break // key, rate-limit or network problem: no point trying other models
  }
  throw new Error(lastErr)
}