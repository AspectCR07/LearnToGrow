import { Capacitor } from '@capacitor/core'
import { useState } from 'react'
import { canEncrypt, isLocked, lock, MIN_PASSWORD, unlock } from '../engine/backup.ts'
import { getState, parseSave, update } from '../store.ts'
import { Sheet } from '../ui/kit.tsx'

const FILE = 'learn-to-grow-backup.json'
const NO_CRYPTO = 'Encryption is not available at this address. Open the installed app, or a page that starts with https.'

async function hand(data: string) {
  if (Capacitor.isNativePlatform()) { // phone web views cannot download, so hand the file to the share menu
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
    const { uri } = await Filesystem.writeFile({ path: FILE, data, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ title: 'Learn To Grow backup', files: [uri] }).catch(() => {}) // closing the menu counts as an error
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  a.download = FILE; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** `file` is the locked backup to open. Without it, this saves a new one. */
function PasswordSheet({ file, onClose, onDone }: { file?: string; onClose: () => void; onDone: (msg: string) => void }) {
  const [pw, setPw] = useState(''), [again, setAgain] = useState('')
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const saving = file === undefined
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('')
    if (saving && pw !== again) return setError('The two passwords are different.')
    setBusy(true)
    try {
      if (saving) { await hand(await lock(JSON.stringify(getState()), pw)); onDone('Encrypted backup created. Keep the password somewhere safe.') }
      else {
        const text = await unlock(file, pw).catch(() => { throw new Error('Wrong password, or the file is damaged. Nothing was changed.') })
        update(parseSave(text)); onDone('Backup restored.')
      }
    } catch (err) { setError(saving ? 'The backup could not be saved. Please try again.' : (err as Error).message); setBusy(false) }
  }
  const type = show ? 'text' : 'password', auto = saving ? 'new-password' : 'current-password'
  return (
    <Sheet title={saving ? 'Lock your backup' : 'Unlock your backup'} onClose={onClose}>
      <form onSubmit={submit}>
        <p>{saving ? 'Choose a password. You will need it to open this backup on any device.' : 'Type the password you chose when you saved it. It replaces what is in the app now.'}</p>
        <label className="field"><span>Password</span><input type={type} value={pw} autoComplete={auto} onChange={e => setPw(e.target.value)} />{saving && <small>At least {MIN_PASSWORD} characters. A few unrelated words work well.</small>}</label>
        {saving && <label className="field"><span>Same password again</span><input type={type} value={again} autoComplete={auto} onChange={e => setAgain(e.target.value)} /></label>}
        <label className="tick"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>
        {saving && <div className="note warn"><b>Nobody can reset this password</b><p>If you forget it, this backup cannot be opened, not even by us.</p></div>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy || (saving ? pw.length < MIN_PASSWORD || !again : !pw)}>{busy ? 'Working…' : saving ? 'Encrypt and save' : 'Unlock and restore'}</button>
      </form>
    </Sheet>
  )
}

export function Backup() {
  const [msg, setMsg] = useState('')
  const [open, setOpen] = useState<{ file?: string } | null>(null)
  const restore = async (f?: File) => {
    if (!f) return
    setMsg('')
    try {
      const text = await f.text()
      if (!isLocked(text)) { update(parseSave(text)); setMsg('Backup restored. That older file is not encrypted, so save a new one and delete it.') }
      else if (canEncrypt()) setOpen({ file: text })
      else setMsg(NO_CRYPTO)
    } catch { setMsg('That file is not a Learn To Grow backup. Nothing was changed.') }
  }
  return (
    <>
      <div className="links"><button className="btn alt" onClick={() => { setMsg(''); if (canEncrypt()) setOpen({}); else setMsg(NO_CRYPTO) }}>Save a backup</button>
        <label className="btn alt file">Restore a backup<input type="file" accept="application/json,.json" onChange={e => { void restore(e.target.files?.[0]); e.target.value = '' }} /></label></div>
      <p role="status">{msg}</p>
      {open && <PasswordSheet file={open.file} onClose={() => setOpen(null)} onDone={m => { setOpen(null); setMsg(m) }} />}
    </>
  )
}
