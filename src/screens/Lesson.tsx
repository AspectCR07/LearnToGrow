import { useEffect, useMemo, useRef, useState } from 'react'
import { isQuestion, LESSONS } from '../data/lessons.ts'
import type { Card } from '../data/lessons.ts'
import { rng } from '../engine/sim.ts'
import { getState, reward, rupees, update } from '../store.ts'
import { Icon, Slider } from '../ui/kit.tsx'

type Done = (right: boolean) => void

function Pick({ card, onDone }: { card: Extract<Card, { t: 'pick' }>; onDone: Done }) {
  const [chosen, setChosen] = useState<number | null>(null)
  return (
    <><h2>{card.q}</h2>
      <div className="options">{card.options.map((o, i) => (
        <button key={o} disabled={chosen !== null} onClick={() => { setChosen(i); onDone(i === card.answer) }}
          className={'option' + (chosen === null ? '' : i === card.answer ? ' right' : i === chosen ? ' wrong' : ' dim')}>
          <span>{o}</span>{chosen !== null && (i === card.answer ? <Icon name="check" /> : i === chosen ? <Icon name="close" /> : null)}
        </button>))}
      </div></>
  )
}

function Sort({ card, onDone }: { card: Extract<Card, { t: 'sort' }>; onDone: Done }) {
  const [placed, setPlaced] = useState<{ ok: boolean }[]>([])
  const now = card.items[placed.length]
  const put = (b: 0 | 1) => {
    const next = [...placed, { ok: now[1] === b }]
    setPlaced(next)
    if (next.length === card.items.length) onDone(next.every(p => p.ok))
  }
  return (
    <><h2>{card.q}</h2>
      <div className="sort-now" aria-live="polite">{now ? <p key={placed.length}>{now[0]}</p> : <p className="muted">All sorted</p>}</div>
      <div className="buckets">{card.buckets.map((name, b) => (
        <div key={name} className="bucket">
          <button className="btn alt" disabled={!now} onClick={() => put(b as 0 | 1)}>{name}</button>
          <ul>{placed.map((p, i) => card.items[i][1] === b && <li key={i} className={p.ok ? 'right' : 'wrong'}><Icon name={p.ok ? 'check' : 'close'} size={18} /><span>{card.items[i][0]}{!p.ok && <small> belongs here</small>}</span></li>)}</ul>
        </div>))}
      </div></>
  )
}

function Order({ card, onDone }: { card: Extract<Card, { t: 'order' }>; onDone: Done }) {
  const mixed = useMemo(() => {
    const r = rng(card.q.length * 31 + card.steps.length)
    const a = card.steps.map((s, i) => ({ s, k: r() + i * 0.01 })).sort((x, y) => x.k - y.k).map(x => x.s)
    return a.every((s, i) => s === card.steps[i]) ? a.reverse() : a
  }, [card])
  const [n, setN] = useState(0)
  const [slips, setSlips] = useState(0)
  const [miss, setMiss] = useState('')
  const tap = (s: string) => {
    if (s !== card.steps[n]) { setSlips(slips + 1); setMiss(s); return }
    setMiss(''); setN(n + 1)
    if (n + 1 === card.steps.length) onDone(slips === 0)
  }
  return (
    <><h2>{card.q}</h2><p className="muted">Tap them in order, first to last.</p>
      <div className="options">{mixed.map(s => {
        const i = card.steps.indexOf(s), set = i < n
        return <button key={s} className={'option' + (set ? ' right' : miss === s ? ' wrong' : '')} disabled={set} onClick={() => tap(s)}><span>{s}</span>{set && <b>{i + 1}</b>}</button>
      })}</div>
      <p className="muted" role="status">{miss ? 'Something else comes before that one.' : ''}</p></>
  )
}

function Flow({ card, onDone }: { card: Extract<Card, { t: 'flow' }>; onDone: Done }) {
  const [n, setN] = useState(0)
  const last = n === card.steps.length - 1
  return (
    <><h2>{card.title}</h2>
      <ol className="flow">{card.steps.map((s, i) => (
        <li key={i} className={i < n ? 'past' : i === n ? 'now' : ''} aria-hidden={i > n}>
          <span className="coin">{i === n ? '₹' : ''}</span><div><b>{s.at}</b>{i <= n && <p>{s.text}</p>}</div>
        </li>))}
      </ol>
      {!last && <button className="btn alt" onClick={() => { setN(n + 1); if (n + 2 === card.steps.length) onDone(true) }}>{card.worked ? 'Next step' : 'Move the money along'}</button>}</>
  )
}

function Play({ card, onDone }: { card: Extract<Card, { t: 'play' }>; onDone: Done }) {
  const spread = card.kind === 'spread'
  const [v, setV] = useState(spread ? 1 : 0)
  const change = (n: number) => { if (v === (spread ? 1 : 0)) onDone(true); setV(n) }
  const start = 100000
  const value = card.kind === 'grow' ? start * 1.1 ** v : card.kind === 'shrink' ? start / 1.05 ** v : start * (1 - 1 / v)
  return (
    <><h2>{card.title}</h2><p>{card.body}</p>
      <div className="play">
        {spread
          ? <><strong>{rupees(value)}</strong><p>left of ₹1,00,000 after one company fails</p>
            <div className="dots" aria-hidden="true">{Array.from({ length: v }, (_, i) => <i key={i} className={i === 0 ? 'gone' : ''} />)}</div></>
          : <><strong>{rupees(value)}</strong><p>{card.kind === 'grow' ? `₹1,00,000 after ${v} years` : `of today's buying power left in ₹1,00,000 after ${v} years`}</p>
            <div className="bars" aria-hidden="true">{Array.from({ length: 31 }, (_, i) => (
              <i key={i} className={i <= v ? 'on' : ''} style={{ height: `${card.kind === 'grow' ? (1.1 ** i / 1.1 ** 30) * 100 : 100 / 1.05 ** i}%` }} />))}</div></>}
        <Slider label={spread ? 'Companies you own' : 'Years'} value={v} min={spread ? 1 : 0} max={spread ? 50 : 30} show={String(v)} onChange={change} />
      </div></>
  )
}

export function LessonPlayer({ id, onExit }: { id: string; onExit: (finished: boolean) => void }) {
  const lesson = LESSONS.find(l => l.id === id)!
  const saved = getState().resume
  const from = saved?.id === id && saved.card < lesson.cards.length ? saved : { card: 0, right: 0, asked: 0 }
  const [i, setI] = useState(from.card)
  const [tally, setTally] = useState({ right: from.right, asked: from.asked })
  const [result, setResult] = useState<boolean | null>(null)
  const [end, setEnd] = useState<{ xp: number; share: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const card = lesson.cards[i]
  useEffect(() => { box.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) }, [i, end])

  const done: Done = right => {
    setResult(right)
    if (isQuestion(card)) setTally(t => ({ right: t.right + (right ? 1 : 0), asked: t.asked + 1 }))
  }
  const next = () => {
    setResult(null)
    if (i + 1 < lesson.cards.length) {
      setI(i + 1)
      update({ resume: { id, card: i + 1, ...tally } })
      return
    }
    const share = tally.asked ? tally.right / tally.asked : 1
    const before = getState().lessons[id]
    const xp = before === undefined ? 20 + tally.right * 5 : share > before ? 10 : 0 // replays only pay for doing better
    update(s => ({ lessons: { ...s.lessons, [id]: Math.max(before ?? 0, share) }, resume: null }))
    reward(xp)
    setEnd({ xp, share })
  }

  if (end) return (
    <div className="lesson"><div className="card finish" ref={box} tabIndex={-1}>
      <div className="burst" aria-hidden="true">{Array.from({ length: 10 }, (_, k) => <i key={k} style={{ rotate: `${k * 36}deg` }} />)}<Icon name="check" size={52} /></div>
      <h1>{end.share === 1 ? 'Every answer right' : 'Lesson done'}</h1>
      <p>{tally.right} of {tally.asked} right first time. {end.xp === 0 ? 'Good practice.' : `You earned ${end.xp} XP and your tree grew.`}</p>
      {end.share < 0.6 && <p className="muted">It is worth another go later. Your best result is the one that counts.</p>}
      <button className="btn" onClick={() => onExit(true)}>Continue</button>
    </div></div>
  )

  const ready = card.t === 'read' || result !== null
  return (
    <div className="lesson">
      <header>
        <button className="icon-btn" onClick={() => onExit(false)} aria-label="Leave lesson, your place is saved"><Icon name="close" /></button>
        <div className="steps" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={lesson.cards.length} aria-valuenow={i}>
          {lesson.cards.map((_, k) => <i key={k} className={k < i ? 'past' : k === i ? 'now' : ''} />)}
        </div>
      </header>
      <div className="card" key={i} ref={box} tabIndex={-1}>
        {card.t === 'read' && <><h2>{card.title}</h2><p className="big">{card.body}</p></>}
        {card.t === 'pick' && <Pick card={card} onDone={done} />}
        {card.t === 'sort' && <Sort card={card} onDone={done} />}
        {card.t === 'order' && <Order card={card} onDone={done} />}
        {card.t === 'flow' && <Flow card={card} onDone={done} />}
        {card.t === 'play' && <Play card={card} onDone={done} />}
      </div>
      <footer className={result === null || !isQuestion(card) ? '' : result ? 'good' : 'bad'}>
        <div role="status">{result !== null && 'why' in card && <><b>{result ? 'Right' : 'Not quite'}</b><p>{card.why}</p></>}</div>
        <button className="btn" disabled={!ready} onClick={next}>{ready ? 'Continue' : card.t === 'play' ? 'Move the slider' : card.t === 'flow' ? card.worked ? 'Work through the steps' : 'Follow the money' : 'Answer to continue'}</button>
      </footer>
    </div>
  )
}
