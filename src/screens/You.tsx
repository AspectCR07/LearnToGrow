import { Capacitor } from '@capacitor/core'
import { useState } from 'react'
import { LESSONS } from '../data/lessons.ts'
import { level, streak } from '../engine/game.ts'
import { fresh, lessonsDone, openLink, parseSave, rupees, update, useStore } from '../store.ts'
import { Icon } from '../ui/kit.tsx'

export function You() {
  const s = useStore()
  const [msg, setMsg] = useState('')
  const [sure, setSure] = useState(false)
  const lv = level(s.xp)
  const backup = async () => {
    if (Capacitor.isNativePlatform()) { // phone web views cannot download, so hand the file to the share menu
      const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
      const { uri } = await Filesystem.writeFile({ path: 'learn-to-grow-backup.json', data: JSON.stringify(s, null, 2), directory: Directory.Cache, encoding: Encoding.UTF8 })
      await Share.share({ title: 'Learn To Grow backup', files: [uri] }).catch(() => {}) // closing the menu counts as an error
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }))
    a.download = 'learn-to-grow-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const restore = async (f?: File) => {
    if (!f) return
    try { update(parseSave(await f.text())); setMsg('Backup restored.') } catch { setMsg('That file is not a Learn To Grow backup. Nothing was changed.') }
  }
  return (
    <>
      <h1>{s.name}</h1>
      <p>{lv.rank} with {s.xp} XP. {lessonsDone(s)} of {LESSONS.length} lessons done, {streak(s.days)}-day streak{s.stormBest > 0 ? `, best storm ${rupees(s.stormBest)}` : ''}.</p>
      <p className="muted">Missing one day a week will not break your streak.</p>
      <section><h2>Your name</h2><label className="field"><span>What we call you</span><input value={s.name} maxLength={24} onChange={e => update({ name: e.target.value })} onBlur={e => { if (!e.target.value.trim()) update({ name: 'Investor' }) }} /></label></section>
      <section><h2>Your data</h2><p>Everything is stored on this device only. Save a backup to move it to another one. The file is not encrypted, so keep it somewhere private.</p>
        <div className="links"><button className="btn alt" onClick={backup}>Save a backup</button>
          <label className="btn alt file">Restore a backup<input type="file" accept="application/json,.json" onChange={e => { void restore(e.target.files?.[0]); e.target.value = '' }} /></label></div>
        <p role="status">{msg}</p>
        <button className="link danger" onClick={() => { if (!sure) return setSure(true); update(fresh()) }}>{sure ? 'Tap again to erase everything on this device' : 'Erase everything'}</button></section>
      <section><h2>Official help</h2><div className="links">
        <button className="btn alt" onClick={() => openLink('https://investor.sebi.gov.in')}>SEBI investor site<Icon name="out" size={18} /></button>
        <button className="btn alt" onClick={() => openLink('https://scores.sebi.gov.in')}>Complain about a broker or adviser<Icon name="out" size={18} /></button></div></section>
      <p className="muted fine">Learn To Grow teaches. It does not sell investments, hold your money, or give registered investment advice. All investments can lose value. Rates and tax rules in the lessons were checked in December 2026.</p>
    </>
  )
}
