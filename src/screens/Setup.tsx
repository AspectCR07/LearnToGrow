import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Profile } from '../engine/types.ts'
import { Money, Slider } from '../ui/kit.tsx'

type Draft = Omit<Profile, 'risk' | 'stability' | 'debt'> & { stability: number | null; r1: number | null; r2: number | null; debt: boolean | null }

const Choice = <T,>({ options, value, onPick }: { options: [string, T][]; value: T | null; onPick: (v: T) => void }) => (
  <div className="options">{options.map(([label, v]) => <button key={label} className={'option' + (value === v ? ' picked' : '')} aria-pressed={value === v} onClick={() => onPick(v)}>{label}</button>)}</div>
)

/** One question per screen, so there is only ever one thing to think about. */
export function Setup({ name, start, onDone, onCancel }: { name: string; start: Profile | null; onDone: (p: Profile) => void; onCancel?: () => void }) {
  const [i, setI] = useState(0)
  const [d, setD] = useState<Draft>(() => start ? { ...start, r1: null, r2: null } : { name, age: 25, years: 10, amount: 0, monthly: 0, expenses: 0, emergency: 0, stability: null, r1: null, r2: null, debt: null })
  const set = (p: Partial<Draft>) => setD({ ...d, ...p })
  const pick = (p: Partial<Draft>) => { set(p); setTimeout(() => setI(n => Math.min(n + 1, steps.length - 1)), 180) }

  const steps: { ok: boolean; body: ReactNode }[] = [
    { ok: true, body: <><h1>How old are you?</h1><Slider label="Age" value={d.age} min={18} max={80} show={String(d.age)} onChange={age => set({ age })} /></> },
    { ok: true, body: <><h1>When will you need this money?</h1><p>Think of the thing it is for: a course, a home, retirement.</p><Slider label="Years from now" value={d.years} min={1} max={30} show={d.years === 1 ? '1 year' : `${d.years} years`} onChange={years => set({ years })} /></> },
    { ok: d.amount + d.monthly > 0, body: <><h1>How much could you invest?</h1><Money label="Savings you have now" value={d.amount} onChange={amount => set({ amount })} /><Money label="You could add each month" hint="Leave empty if you are not sure" value={d.monthly} onChange={monthly => set({ monthly })} /></> },
    { ok: d.expenses > 0, body: <><h1>What does a month cost you?</h1><Money label="Rent, food, bills and the rest" value={d.expenses} onChange={expenses => set({ expenses })} /><Money label="Emergency money already set aside" hint="Do not count the savings you just entered" value={d.emergency} onChange={emergency => set({ emergency })} /></> },
    { ok: d.stability !== null, body: <><h1>How steady is your income?</h1><Choice value={d.stability} onPick={stability => pick({ stability })} options={[['Very steady, like a salaried job', 0.9], ['Mostly steady', 0.6], ['It goes up and down', 0.3], ['No income right now', 0.1]]} /></> },
    { ok: d.r1 !== null, body: <><h1>₹1,00,000 becomes ₹75,000 in a month. You would…</h1><Choice value={d.r1} onPick={r1 => pick({ r1 })} options={[['Sell everything', 0], ['Sell some, to sleep better', 0.35], ['Wait it out', 0.75], ['Add more', 1]]} /></> },
    { ok: d.r2 !== null, body: <><h1>Pick the 10-year ride you prefer</h1><Choice value={d.r2} onPick={r2 => pick({ r2 })} options={[['Smooth and slow. Never down much', 0.05], ['A few bumps for a bit more growth', 0.45], ['Big drops, for a shot at the most growth', 0.95]]} /></> },
    { ok: d.debt !== null, body: <><h1>Any credit card or high-interest loan?</h1><p>Anything charging more than about 12% a year.</p><Choice value={d.debt} onPick={debt => set({ debt })} options={[['Yes', true], ['No', false]]} /></> },
  ]
  const step = steps[i], last = i === steps.length - 1
  const finish = () => {
    const { r1, r2, stability, debt, ...rest } = d
    onDone({ ...rest, risk: (r1! + r2!) / 2, stability: stability!, debt: debt! })
  }
  return (
    <div className="lesson">
      <header>
        {(i > 0 || onCancel) && <button className="link" onClick={() => i ? setI(i - 1) : onCancel!()}>{i ? 'Back' : 'Cancel'}</button>}
        <div className="steps" role="progressbar" aria-label="Questions" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={i}>{steps.map((_, k) => <i key={k} className={k < i ? 'past' : k === i ? 'now' : ''} />)}</div>
      </header>
      <div className="card" key={i}>{step.body}</div>
      <footer><button className="btn" disabled={!step.ok} onClick={() => last ? finish() : setI(i + 1)}>{last ? 'Show my plan' : 'Next'}</button></footer>
    </div>
  )
}
