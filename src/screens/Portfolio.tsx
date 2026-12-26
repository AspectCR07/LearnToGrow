import { useState } from 'react'
import { ASSET, ASSETS } from '../data/assets.ts'
import { makePlan } from '../engine/allocator.ts'
import { dayKey } from '../engine/game.ts'
import { portfolioMix } from '../engine/score.ts'
import type { ClassId, Holding } from '../engine/types.ts'
import { openLink, pct, rupees, update, useStore } from '../store.ts'
import { Icon, Money, Sheet, Swatch } from '../ui/kit.tsx'

export function HoldingForm({ start, cls, onClose }: { start?: Holding; cls?: ClassId; onClose: () => void }) {
  const [h, setH] = useState<Holding>(() => start ?? { id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()), name: '', cls: cls ?? 'large', single: false, invested: 0, value: 0, date: dayKey() })
  const [sure, setSure] = useState(false)
  const set = (p: Partial<Holding>) => setH({ ...h, ...p })
  const save = () => {
    const done = { ...h, name: h.name.trim(), value: start || h.value ? h.value : h.invested }
    update(s => ({ holdings: start ? s.holdings.map(x => x.id === h.id ? done : x) : [...s.holdings, done] }))
    onClose()
  }
  return (
    <Sheet title={start ? 'Update investment' : 'Record an investment'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); save() }}>
        <label className="field"><span>What did you invest in?</span><input value={h.name} maxLength={60} placeholder={h.single ? 'Company name' : 'Fund, deposit or scheme name'} onChange={e => set({ name: e.target.value })} /></label>
        <label className="tick"><input type="checkbox" checked={h.single} onChange={e => set({ single: e.target.checked, cls: e.target.checked && !['large', 'mid', 'world'].includes(h.cls) ? 'large' : h.cls })} />This is one company's share</label>
        <label className="field"><span>Type</span><select value={h.cls} onChange={e => set({ cls: e.target.value as ClassId })}>
          {ASSETS.filter(a => !h.single || ['large', 'mid', 'world'].includes(a.id)).map(a => <option key={a.id} value={a.id}>{h.single ? { large: 'Large Indian company', mid: 'Mid-size or smaller Indian company', world: 'Company outside India' }[a.id as 'large'] : a.name}</option>)}</select></label>
        <Money label="Amount invested" value={h.invested} onChange={invested => set({ invested })} />
        <Money label="Worth today" hint={start ? 'Copy this from your broker or fund app.' : 'Leave empty if you just bought it.'} value={h.value} onChange={value => set({ value })} />
        <label className="field"><span>Date</span><input type="date" value={h.date} max={dayKey()} onChange={e => set({ date: e.target.value })} /></label>
        <button className="btn" disabled={!h.name.trim() || !h.invested}>Save</button>
        {start && <button type="button" className="link danger" onClick={() => { if (!sure) return setSure(true); update(s => ({ holdings: s.holdings.filter(x => x.id !== h.id) })); onClose() }}>{sure ? 'Tap again to remove this record' : 'Remove'}</button>}
      </form>
    </Sheet>
  )
}

const CHECKS = ['I have my emergency money set aside', 'I can explain how this company makes money', 'It will be under 10% of everything I invest', 'I will not need this money for at least 5 years']

/** A deliberate pause between "I want this stock" and the broker's buy button. */
function StockCheck({ onClose, onRecord }: { onClose: () => void; onRecord: () => void }) {
  const [on, setOn] = useState<boolean[]>(CHECKS.map(() => false))
  const [sym, setSym] = useState('')
  const all = on.every(Boolean), code = encodeURIComponent(sym.trim().toUpperCase())
  return (
    <Sheet title="Thinking about one company?" onClose={onClose}>
      <p>One company can fall to zero. An index fund cannot unless every company in it does. If you still want this share, check these honestly.</p>
      {CHECKS.map((c, i) => <label key={c} className="tick"><input type="checkbox" checked={on[i]} onChange={e => setOn(on.map((v, k) => k === i ? e.target.checked : v))} />{c}</label>)}
      <p role="status"><b>{all ? 'You have thought it through.' : `${on.filter(Boolean).length} of 4. If one is not true yet, a fund is the better first step.`}</b></p>
      <label className="field"><span>NSE symbol</span><input value={sym} maxLength={20} placeholder="For example, INFY" autoCapitalize="characters" onChange={e => setSym(e.target.value.replace(/[^a-z0-9&-]/gi, ''))} /></label>
      <h3>Read about it</h3>
      <div className="links">
        <button className="btn alt" disabled={!code} onClick={() => openLink(`https://www.screener.in/company/${code}/`)}>Company accounts on Screener<Icon name="out" size={18} /></button>
        <button className="btn alt" disabled={!code} onClick={() => openLink(`https://www.nseindia.com/get-quotes/equity?symbol=${code}`)}>Official page on NSE<Icon name="out" size={18} /></button>
      </div>
      {all && <><h3>Buy it on your broker</h3><div className="links">
        <button className="btn alt" onClick={() => openLink('https://groww.in/stocks')}>Groww<Icon name="out" size={18} /></button>
        <button className="btn alt" onClick={() => openLink('https://kite.zerodha.com')}>Zerodha Kite<Icon name="out" size={18} /></button></div></>}
      <button className="link" onClick={onRecord}>I bought it, record it</button>
    </Sheet>
  )
}

export function Portfolio({ onPlan }: { onPlan: () => void }) {
  const s = useStore()
  const [form, setForm] = useState<Holding | 'new' | null>(null)
  const [stock, setStock] = useState(false)
  const { mix, total, topStock } = portfolioMix(s.holdings)
  const invested = s.holdings.reduce((t, h) => t + h.invested, 0)
  const plan = s.profile && makePlan(s.profile).mix
  const gap = plan && total > 0 ? ASSETS.map(a => ({ a, d: plan[a.id] - mix[a.id] })).sort((x, y) => y.d - x.d)[0] : null
  const change = total - invested
  return (
    <>
      {s.holdings.length === 0 ? (
        <section className="empty"><h1>Your tree has no roots yet</h1><p>Record what you already own, even one FD. Each type grows its own root, and you will see how well they hold you up.</p><button className="btn" onClick={() => setForm('new')}>Record an investment</button></section>
      ) : <>
        <h1>{rupees(total)}</h1>
        <p>You put in {rupees(invested)}. {change === 0 ? 'No change so far.' : `That is ${change > 0 ? 'up' : 'down'} ${rupees(Math.abs(change))} (${Math.abs(change / invested * 100).toFixed(1)}%).`}</p>
        <button className="btn" onClick={() => setForm('new')}>Record an investment</button>
        <section>
          <h2>How you are spread</h2>
          <ul className="compare">{ASSETS.filter(a => mix[a.id] > 0 || (plan && plan[a.id] > 0)).map(a => (
            <li key={a.id}><span><Swatch id={a.id} />{a.short}</span>
              <div className="track"><i style={{ width: pct(mix[a.id]), background: `var(--c-${a.id})` }} />{plan && <em style={{ left: pct(plan[a.id]) }} />}</div>
              <span className="num"><b>{pct(mix[a.id])}</b>{plan && <small>plan {pct(plan[a.id])}</small>}</span></li>))}
          </ul>
          {plan ? <p className="muted">The upright mark is your plan.</p> : <p><button className="link" onClick={onPlan}>Build a plan</button> to see how this compares.</p>}
          {topStock > 0.1 && <div className="note warn"><b>{pct(topStock)} is in one company</b><p>If it fails, so does that much of your money. Under 10% is a safer ceiling.</p></div>}
          {gap && (gap.d > 0.04
            ? <div className="note"><b>Next root to grow: {gap.a.short}</b><p>You hold {pct(mix[gap.a.id])}, and your plan has {pct(plan![gap.a.id])}. Send your next investment there and you will not need to sell anything.</p></div>
            : <div className="note"><b>You are on plan</b><p>Nothing to fix. Look again in six months.</p></div>)}
        </section>
        <section><h2>Everything you have recorded</h2>
          <ul className="slices">{[...s.holdings].sort((a, b) => b.date.localeCompare(a.date)).map(h => (
            <li key={h.id}><button onClick={() => setForm(h)}><Swatch id={h.cls} /><span><b>{h.name}</b><small>{h.single ? 'One company' : ASSET[h.cls].short}, {h.date ? new Date(h.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'no date'}</small></span>
              <span className="num"><b>{rupees(h.value)}</b><small>put in {rupees(h.invested)}</small></span></button></li>))}
          </ul><p className="muted">Tap one to update what it is worth. Twice a year is plenty.</p></section>
      </>}
      <section><h2>Eyeing a single stock?</h2><p>Run it through four quick checks before you go to your broker.</p><button className="btn alt" onClick={() => setStock(true)}>Check a stock</button></section>
      {form && <HoldingForm start={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      {stock && <StockCheck onClose={() => setStock(false)} onRecord={() => { setStock(false); setForm('new') }} />}
    </>
  )
}
