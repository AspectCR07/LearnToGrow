import { useMemo, useState } from 'react'
import { LESSONS, PARTS } from '../data/lessons.ts'
import type { Card } from '../data/lessons.ts'
import { dayKey, level, streak } from '../engine/game.ts'
import { reward, update, useStore } from '../store.ts'
import { Icon, Sheet } from '../ui/kit.tsx'

function Recall({ onClose }: { onClose: () => void }) {
  const s = useStore()
  // Fixed when opened: a question from something already learnt, a different one each day.
  const card = useMemo(() => {
    const pool = LESSONS.filter(l => l.id in s.lessons).flatMap(l => l.cards).filter((c): c is Extract<Card, { t: 'pick' }> => c.t === 'pick')
    return pool[Math.floor(Date.now() / 864e5) % pool.length]
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [got, setGot] = useState<number | null>(null)
  return (
    <Sheet title="Do you remember?" onClose={onClose}>
      <p className="big">{card.q}</p>
      <div className="options">{card.options.map((o, i) => (
        <button key={o} className={'option' + (got === null ? '' : i === card.answer ? ' right' : i === got ? ' wrong' : ' dim')} disabled={got !== null}
          onClick={() => { setGot(i); update({ recallDay: dayKey() }); reward(i === card.answer ? 10 : 5) }}>{o}</button>))}
      </div>
      <div role="status">{got !== null && <><p><b>{got === card.answer ? 'Right, 10 XP.' : 'Not quite, 5 XP for trying.'}</b> {card.why}</p><button className="btn" onClick={onClose}>Done</button></>}</div>
    </Sheet>
  )
}

export function Learn({ onLesson, onStorm }: { onLesson: (id: string) => void; onStorm: () => void }) {
  const s = useStore()
  const [recall, setRecall] = useState(false)
  const next = LESSONS.find(l => l.id === s.resume?.id) ?? LESSONS.find(l => !(l.id in s.lessons))
  const lv = level(s.xp), run = streak(s.days), today = dayKey()
  const started = Object.keys(s.lessons).length > 0
  return (
    <>
      <div className="status">
        <span><Icon name="flame" /><b>{run}</b> day{run === 1 ? '' : 's'}</span>
        <span className="lv"><b>{lv.rank}</b><progress value={lv.progress} aria-label={`${lv.toNext} XP to the next level`} /><small>{lv.toNext} XP to go</small></span>
      </div>
      {next ? (
        <section className="next">
          <h1>{next.title}</h1>
          <p>{s.resume?.id === next.id ? `You stopped at card ${s.resume.card + 1} of ${next.cards.length}.` : `${next.cards.length} quick cards, about ${next.mins} ${next.mins === 1 ? 'minute' : 'minutes'}.`}</p>
          <button className="btn sun" onClick={() => onLesson(next.id)}>{s.resume?.id === next.id ? 'Pick up where you left off' : 'Start lesson'}</button>
        </section>
      ) : <section className="next"><h1>You finished every lesson</h1><p>Keep it fresh with the daily question, or ride out another storm.</p></section>}

      <section>
        <h2>Today</h2>
        <div className="quests">
          <button disabled={!started || s.recallDay === today} onClick={() => setRecall(true)}><b>One-question recall</b><small>{s.recallDay === today ? 'Done. A new one comes tomorrow.' : started ? '20 seconds, up to 10 XP' : 'Opens after your first lesson'}</small></button>
          <button onClick={onStorm}><b>Ride the storm</b><small>{s.stormDay === today ? 'Play again for practice' : 'Live through 10 market years in 1 minute'}</small></button>
        </div>
      </section>

      {PARTS.map(p => <div key={p.title} className="part">
        <h2>{p.title}</h2><p className="muted">{p.units.flatMap(u => u.lessons).filter(l => l.id in s.lessons).length} of {p.units.flatMap(u => u.lessons).length} done. Open any lesson you like.</p>
        {p.units.map(u => (
        <section key={u.id} className="unit">
          <h3>{u.title}</h3><p className="muted">{u.about}</p>
          <ol>{u.lessons.map(l => {
            const done = l.id in s.lessons
            return <li key={l.id}><button className={done ? 'done' : l.id === next?.id ? 'here' : ''} onClick={() => onLesson(l.id)}>
              <span className="knot">{done && <Icon name="check" size={18} />}</span><b>{l.title}</b><small>{done ? `${Math.round(s.lessons[l.id] * 100)}% right` : `${l.mins} min`}</small></button></li>
          })}</ol>
        </section>))}
      </div>)}
      {recall && <Recall onClose={() => setRecall(false)} />}
    </>
  )
}
