import { expect, it } from 'vitest'
import { isLocked, lock, unlock } from '../src/engine/backup.ts'

const text = JSON.stringify({ name: 'आशा ₹', holdings: Array.from({ length: 3000 }, (_, i) => ({ i, name: 'Fund' })) })
const pw = 'mango river 42'

it('opens with the right password only, and hides everything inside', async () => {
  const file = await lock(text, pw)
  expect(isLocked(file)).toBe(true); expect(file).not.toMatch(/holdings|Fund|mango/)
  expect(await unlock(file, pw)).toBe(text)
  await expect(unlock(file, 'mango river 43')).rejects.toThrow()
})
it('never makes the same file twice', async () => {
  const [a, b] = (await Promise.all([lock('x', pw), lock('x', pw)])).map(f => JSON.parse(f))
  for (const k of ['salt', 'iv', 'data']) expect(a[k]).not.toBe(b[k])
})
it('refuses a file that was changed', async () => {
  const f = JSON.parse(await lock('{"xp":1}', pw)), flip = (s: string) => (s[0] === 'A' ? 'B' : 'A') + s.slice(1)
  for (const x of [{ data: flip(f.data) }, { iv: flip(f.iv) }, { salt: flip(f.salt) }, { rounds: 1000 }, { rounds: 1e12 }, { encrypted: 2 }, { data: undefined }])
    await expect(unlock(JSON.stringify({ ...f, ...x }), pw), JSON.stringify(Object.keys(x))).rejects.toThrow()
})
it('accepts a password typed on a keyboard that builds letters differently', async () => { expect(await unlock(await lock('x', 'caf\u00e9 café12'), 'cafe\u0301 cafe\u030112')).toBe('x') })
it('refuses short passwords, and knows an old unencrypted backup', async () => {
  await expect(lock('x', 'short')).rejects.toThrow()
  for (const s of ['{"v":1,"name":"Asha"}', 'null', 'junk']) expect(isLocked(s)).toBe(false)
})
