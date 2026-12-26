import { useState } from 'react'
import { LESSONS } from '../data/lessons.ts'
import { level, streak } from '../engine/game.ts'
import { fresh, lessonsDone, openLink, rupees, update, useStore } from '../store.ts'
import { Icon } from '../ui/kit.tsx'
import { Backup } from './Backup.tsx'

export function You() {
  const s = useStore()
  const [sure, setSure] = useState(false)
  const lv = level(s.xp)
  return (
    <>
      <h1>{s.name}</h1>
      <p>{lv.rank} with {s.xp} XP. {lessonsDone(s)} of {LESSONS.length} lessons done, {streak(s.days)}-day streak{s.stormBest > 0 ? `, best storm ${rupees(s.stormBest)}` : ''}.</p>
      <p className="muted">Missing one day a week will not break your streak.</p>
      <section><h2>Your name</h2><label className="field"><span>What we call you</span><input value={s.name} maxLength={24} onChange={e => update({ name: e.target.value })} onBlur={e => { if (!e.target.value.trim()) update({ name: 'Investor' }) }} /></label></section>
      <section><h2>Your data</h2><p>Everything is stored on this device only. Save a backup to move it to another one. The file is encrypted with a password you choose.</p>
        <Backup />
        <button className="link danger" onClick={() => { if (!sure) return setSure(true); update(fresh()) }}>{sure ? 'Tap again to erase everything on this device' : 'Erase everything'}</button></section>
      <section><h2>Official help</h2><div className="links">
        <button className="btn alt" onClick={() => openLink('https://investor.sebi.gov.in')}>SEBI investor site<Icon name="out" size={18} /></button>
        <button className="btn alt" onClick={() => openLink('https://scores.sebi.gov.in')}>Complain about a broker or adviser<Icon name="out" size={18} /></button></div></section>
      <p className="muted fine">Learn To Grow teaches. It does not sell investments, hold your money, or give registered investment advice. All investments can lose value. Rates and tax rules in the lessons were checked in December 2026.</p>
    </>
  )
}
