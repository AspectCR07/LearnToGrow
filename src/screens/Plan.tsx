import { useDeferredValue, useMemo, useState } from 'react'
import { ASSET, ASSETS } from '../data/assets.ts'
import { makePlan } from '../engine/allocator.ts'
import { project } from '../engine/sim.ts'
import type { ClassId, Profile } from '../engine/types.ts'
import { openLink, pct, rupees, update, useStore } from '../store.ts'
import { FanChart } from '../ui/FanChart.tsx'
import { Icon, Sheet, Slider, Swatch } from '../ui/kit.tsx'
import { Setup } from './Setup.tsx'

const SITUATIONS: { name: string; set: Partial<Profile> }[] = [
  { name: 'Student, course in 1 year', set: { age: 20, years: 1, risk: 0.5, stability: 0.1 } },
  { name: 'First job, long view', set: { age: 24, years: 25, risk: 0.8, stability: 0.9 } },
  { name: 'Home deposit in 4 years', set: { age: 31, years: 4, risk: 0.5, stability: 0.9 } },
  { name: 'Child\'s college in 14 years', set: { age: 34, years: 14, risk: 0.55, stability: 0.9 } },
  { name: 'Freelancer, 10 years', set: { age: 29, years: 10, risk: 0.55, stability: 0.3 } },
  { name: 'Retiring in 5 years', set: { age: 55, years: 5, risk: 0.3, stability: 0.9 } },
  { name: 'Already retired', set: { age: 66, years: 12, risk: 0.2, stability: 0.6 } },
]
const feel = (r: number) => r < 0.25 ? 'Very careful' : r < 0.45 ? 'Careful' : r < 0.65 ? 'Balanced' : r < 0.85 ? 'Bold' : 'Very bold'

export function AssetSheet({ id, amount, onClose, onRecord }: { id: ClassId; amount?: number; onClose: () => void; onRecord: () => void }) {
  const a = ASSET[id]
  return (
    <Sheet title={a.name} onClose={onClose}>
      <p className="big">{a.what}</p>
      <dl><dt>How it pays</dt><dd>{a.pays}</dd><dt>What can go wrong</dt><dd>{a.watch}</dd></dl>
      <h3>Look for these when you choose</h3>
      <ul className="checks">{a.check.map(c => <li key={c}><Icon name="check" size={20} />{c}</li>)}</ul>
      <h3>Where to buy</h3>
      <div className="links">{a.places.map(p => <button key={p.url} className="btn alt" onClick={() => openLink(p.url)}>{p.label}<Icon name="out" size={18} /></button>)}
        {id === 'fixed' && <p className="muted">For an FD, use your own bank's app.</p>}</div>
      <p className="muted">You buy on their site, not here. Learn To Grow earns nothing from these links, and other platforms sell the same things.</p>
      <button className="btn" onClick={onRecord}>{amount ? `I invested, record it` : 'Record an investment'}</button>
    </Sheet>
  )
}

export function Plan({ onRecord }: { onRecord: (id: ClassId) => void }) {
  const s = useStore()
  const [setup, setSetup] = useState(false)
  const [trial, setTrial] = useState<Partial<Profile> | null>(null)
  const [open, setOpen] = useState<ClassId | null>(null)
  const p = useMemo(() => s.profile && { ...s.profile, ...trial }, [s.profile, trial])
  const plan = useMemo(() => p && makePlan(p), [p])
  const slow = useDeferredValue(p)
  const fan = useMemo(() => { if (!slow) return null; const x = makePlan(slow); return { ...project(x.mix, x.invest, slow.monthly, slow.years), years: slow.years } }, [slow])

  if (setup) return <Setup name={s.name} start={s.profile} onCancel={() => setSetup(false)} onDone={profile => { update({ profile }); setTrial(null); setSetup(false); window.scrollTo(0, 0) }} />
  if (!p || !plan || !fan) return (
    <section className="empty"><h1>A mix that fits you</h1><p>Answer eight short questions. You will see how to split your money, why, and what it could turn into. Your answers stay on this device.</p>
      <button className="btn" onClick={() => setSetup(true)}>Build my plan</button></section>
  )
  const slices = ASSETS.filter(a => plan.mix[a.id] > 0)
  const nothing = plan.invest + p.monthly === 0
  const vary = (x: Partial<Profile>) => setTrial({ ...trial, ...x })
  return (
    <>
      <h1>{trial ? 'Trying something out' : `Your mix, ${s.name}`}</h1>
      {trial && <div className="note"><p>Your saved plan has not changed.</p><div className="row">
        <button className="link" onClick={() => setTrial(null)}>Back to mine</button><button className="link" onClick={() => { update({ profile: p }); setTrial(null) }}>Save this as my plan</button></div></div>}

      {plan.clearDebtFirst && <div className="note warn"><b>Clear the expensive loan first</b><p>Paying off a 36% card is a certain 36% return. Nothing below can promise that. Come back to this mix once it is gone.</p></div>}
      {plan.reserve > 0 && <div className="note"><b>First, keep {rupees(plan.reserve)} as emergency money</b><p>That builds {plan.reserve + p.emergency >= plan.targetMonths * p.expenses ? 'a full' : 'part of a'} {plan.targetMonths}-month cushion in savings or a liquid fund.{' '}
        {plan.invest > 0 ? `The other ${rupees(plan.invest)} can be invested.` : 'Invest once the cushion is full. The mix below is for later.'}</p></div>}

      <section>
        <div className="mixbar" aria-hidden="true">{slices.map(a => <i key={a.id} style={{ flexGrow: plan.mix[a.id], background: `var(--c-${a.id})` }} />)}</div>
        <ul className="slices">{slices.map(a => (
          <li key={a.id}><button onClick={() => setOpen(a.id)}><Swatch id={a.id} /><span><b>{a.name}</b><small>{a.pays}</small></span>
            <span className="num"><b>{pct(plan.mix[a.id])}</b>{plan.invest > 0 ? <small>{rupees(plan.invest * plan.mix[a.id])}</small> : p.monthly > 0 ? <small>{rupees(p.monthly * plan.mix[a.id])}/mo</small> : null}</span></button></li>))}
        </ul>
        <p className="muted">Tap a slice for what it is, what to check, and where to buy it.</p>
      </section>

      <section><h2>Why this mix</h2><ul className="why">{plan.reasons.map(r => <li key={r}>{r}</li>)}</ul></section>

      {!nothing && <section>
        <h2>What it could turn into</h2>
        <FanChart key={fan.years} fan={fan} />
        <p>{fan.lossChance < 0.01 ? 'Almost none of the 800 simulated futures ended' : `${Math.round(fan.lossChance * 100)} in 100 simulated futures ended`} with less than you put in, before inflation, tax and fees.</p>
        <details><summary>See the numbers and assumptions</summary>
          <table><thead><tr><th>Year</th><th>You put in</th><th>1 in 10 worse than</th><th>Middle</th><th>1 in 10 better than</th></tr></thead>
            <tbody>{fan.mid.map((m, i) => (i % Math.ceil(fan.years / 6) === 0 || i === fan.years) && <tr key={i}><td>{i}</td><td>{rupees(fan.paidIn[i])}</td><td>{rupees(fan.low[i])}</td><td>{rupees(m)}</td><td>{rupees(fan.high[i])}</td></tr>)}</tbody></table>
          <p className="muted">These are simulations built on assumed long-run averages (for example 12.5% a year for large companies, 6.9% for deposits) with a share crash about once in 12 years. They are not forecasts.</p>
        </details>
      </section>}

      <section className="tryout">
        <h2>What if…</h2>
        <Slider label="I need the money in" value={p.years} min={1} max={30} show={p.years === 1 ? '1 year' : `${p.years} years`} onChange={years => vary({ years })} />
        <Slider label="With swings, I am" value={Math.round(p.risk * 100)} min={0} max={100} step={5} show={feel(p.risk)} onChange={r => vary({ risk: r / 100 })} />
        <h3>Or see someone else's situation</h3>
        <div className="chips">{SITUATIONS.map(x => <button key={x.name} className={trial && Object.entries(x.set).every(([k, v]) => p[k as keyof Profile] === v) ? 'on' : ''}
          onClick={() => { setTrial(x.set); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{x.name}</button>)}</div>
      </section>
      <button className="link" onClick={() => setSetup(true)}>Answer the questions again</button>
      <p className="muted fine">Learn To Grow teaches and gives examples of mixes. It is not a SEBI-registered investment adviser and does not know everything about your situation. For large or complicated decisions, speak to a registered one.</p>
      {open && <AssetSheet id={open} amount={plan.invest * plan.mix[open]} onClose={() => setOpen(null)} onRecord={() => { const id = open; setOpen(null); onRecord(id) }} />}
    </>
  )
}
