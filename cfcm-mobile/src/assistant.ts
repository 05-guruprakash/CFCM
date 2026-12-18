import { allClassrooms, availableClassrooms, nowWindow } from './api'

const KEY = process.env.EXPO_PUBLIC_AI_API_KEY
const MODELS = ['openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant']
export type Msg = { role: 'user' | 'assistant'; content: string }

async function liveContext(q: string) {
  if (!/free|avail|room|lab|book|seat|empty|capacity|where/i.test(q)) return ''
  const [free, all] = await Promise.all([availableClassrooms(nowWindow()).catch(() => []), allClassrooms().catch(() => [])])
  const f = free.slice(0, 40).map((r) => `${r.name} (${r.building.name}, floor ${r.floor}, ${r.capacity} seats)`).join('; ')
  return `Live data. Free now: ${f || 'none'}. Total rooms: ${all.length}.`
}

export async function ask(history: Msg[], role: string): Promise<string> {
  if (!KEY) return 'Set EXPO_PUBLIC_AI_API_KEY in .env and restart Expo.'
  const last = history[history.length - 1]?.content ?? ''
  const ctx = await liveContext(last)
  const messages = [
    { role: 'system', content: `You are the CFCM Assistant for a campus classroom and facility manager (MIT campus, Chromepet). User role: ${role}. Be brief and practical. ${ctx}` },
    ...history.slice(-10),
  ]
  for (const model of MODELS) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({ model, messages, temperature: 0.4 }),
      })
      if (!r.ok) continue
      const d = await r.json()
      const t = d?.choices?.[0]?.message?.content
      if (t) return t
    } catch {}
  }
  return 'The assistant is unavailable right now. Try again shortly.'
}
