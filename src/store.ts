import { useSyncExternalStore } from 'react'
import { makePlan } from './engine/allocator.ts'
import { dayKey } from './engine/game.ts'
import { portfolioMix, smartScore } from './engine/score.ts'
import type { ScoreInput } from './engine/score.ts'
import { CLASS_IDS } from './engine/types.ts'
import type { Holding, Profile } from './engine/types.ts'
import { LESSONS } from './data/lessons.ts'

export interface State {
  v: 1
  name: string
  profile: Profile | null
  /** Best share of questions right first time, by lesson id */
  lessons: Record<string, number>
  xp: number
  days: string[]
  resume: { id: string; card: number; right: number; asked: number } | null
  holdings: Holding[]
  recallDay: string
  stormDay: string
  stormBest: number
}

const KEY = 'banyan.v1'

export const fresh = (): State => ({
  v: 1, name: '', profile: null, lessons: {}, xp: 0, days: [], resume: null, holdings: [], recallDay: '', stormDay: '', stormBest: 0,
})

const amount = (x: unknown, lo = 0, hi = Number.MAX_VALUE) => typeof x === 'number' && x >= lo && x <= hi
const profileOk = (p: Profile) => typeof p === 'object' && amount(p.age) && amount(p.years, 1, 60) && amount(p.risk, 0, 1) && amount(p.stability, 0, 1)
  && [p.amount, p.monthly, p.expenses, p.emergency].every(n => amount(n)) && typeof p.debt === 'boolean'
const holdingOk = (h: Holding | null) => !!h && typeof h.id === 'string' && typeof h.name === 'string' && typeof h.date === 'string'
  && typeof h.single === 'boolean' && CLASS_IDS.includes(h.cls) && amount(h.invested) && amount(h.value)
const saveOk = (s: State) => s.v === 1 && typeof s.name === 'string' && (s.profile === null || profileOk(s.profile))
  && !!s.lessons && typeof s.lessons === 'object' && Object.values(s.lessons).every(n => amount(n, 0, 1))
  && [s.xp, s.stormBest].every(n => amount(n)) && [s.recallDay, s.stormDay].every(d => typeof d === 'string')
  && Array.isArray(s.days) && s.days.every(d => typeof d === 'string') && Array.isArray(s.holdings) && s.holdings.every(holdingOk)
  && (s.resume === null || (typeof s.resume.id === 'string' && Number.isInteger(s.resume.card) && [s.resume.card, s.resume.right, s.resume.asked].every(n => amount(n))))

/** Refuses anything damaged: one bad value would crash a screen every time the app opens. */
export function parseSave(text: string): State {
  const { league: _, ...saved } = JSON.parse(text) ?? {} // league: saves from before it was removed
  if (saved.v !== 1) throw new Error('Not a Learn To Grow backup')
  const s = { ...fresh(), ...saved } as State
  if (!saveOk(s)) throw new Error('This backup is damaged')
  return s
}

function load(): State {
  const raw = localStorage.getItem(KEY)
  if (!raw) return fresh()
  try { return parseSave(raw) } catch {
    localStorage.setItem(KEY + '.unreadable', raw) // never silently destroy someone's records
    return fresh()
  }
}

let state = load()
const subs = new Set<() => void>()
export const getState = () => state
export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  localStorage.setItem(KEY, JSON.stringify(state))
  subs.forEach(f => f())
}
export const useStore = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, getState)

/** XP is only ever given for learning. Putting in more money never earns any. */
export function reward(xp: number) {
  update(s => ({ xp: s.xp + xp, days: s.days.includes(dayKey()) ? s.days : [...s.days, dayKey()] }))
}

export const lessonsDone = (s: State) => LESSONS.filter(l => l.id in s.lessons).length

export function scoreInput(s: State): ScoreInput | null {
  if (!s.profile) return null
  const { mix, topStock } = portfolioMix(s.holdings)
  const done = LESSONS.filter(l => l.id in s.lessons)
  return {
    mix, topStock, plan: makePlan(s.profile).mix,
    cushionMonths: s.profile.expenses > 0 ? Math.min(12, s.profile.emergency / s.profile.expenses) : 6,
    debt: s.profile.debt, lessonsDone: done.length, lessonsTotal: LESSONS.length,
    accuracy: done.length ? done.reduce((t, l) => t + s.lessons[l.id], 0) / done.length : 0,
  }
}
export const myScore = (s: State) => { const i = scoreInput(s); return i && smartScore(i) }

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const rupees = (n: number) => '₹' + inr.format(Math.round(n))
export const short = (n: number) =>
  n >= 1e7 ? `₹${+(n / 1e7).toFixed(1)} Cr` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(1)} L` : n >= 1000 ? `₹${+(n / 1000).toFixed(n < 10000 ? 1 : 0)}K` : rupees(n)
export const pct = (x: number) => `${Math.round(x * 100)}%`
export const openLink = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')
