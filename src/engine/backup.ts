/**
 * Locks a backup with the person's password: PBKDF2-SHA256 turns it into a key, AES-256-GCM encrypts and detects tampering.
 * There is no built-in key on purpose. This code is public, so a key hidden in it would protect nothing.
 */
const APP = 'learn-to-grow'
const ROUNDS = 600_000
export const MIN_PASSWORD = 8

const toText = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
const toBytes = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))

/** Browsers only offer encryption on https, localhost and inside the installed apps. */
export const canEncrypt = () => !!globalThis.crypto?.subtle

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  // NFKC: the same password typed on two keyboards can be stored as different characters
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function lock(text: string, password: string): Promise<string> {
  if (password.length < MIN_PASSWORD) throw new Error('Password is too short')
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)) // new every time
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(password, salt, ROUNDS), new TextEncoder().encode(text))
  return JSON.stringify({ app: APP, encrypted: 1, rounds: ROUNDS, salt: toText(salt), iv: toText(iv), data: toText(new Uint8Array(data)) }, null, 2)
}

export function isLocked(file: string): boolean {
  try { const f = JSON.parse(file); return f?.app === APP && 'encrypted' in f } catch { return false }
}

/** Throws for a wrong password and for a changed file. The two cannot be told apart. */
export async function unlock(file: string, password: string): Promise<string> {
  const f = JSON.parse(file)
  if (f.encrypted !== 1 || !Number.isInteger(f.rounds) || f.rounds < 1 || f.rounds > 5_000_000) throw new Error('Unknown backup format') // the limit stops a doctored file freezing the app
  const key = await keyFrom(password, toBytes(f.salt), f.rounds)
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(f.iv) }, key, toBytes(f.data)))
}
