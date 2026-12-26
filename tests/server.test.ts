// @vitest-environment node
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { createApp } from '../server/server.ts'

const app = createApp()
let base = ''
beforeAll(async () => { await new Promise<void>(r => app.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${(app.address() as AddressInfo).port}` })
afterAll(() => new Promise<void>(r => { app.closeAllConnections(); app.close(() => r()) }))

it('does not serve files outside the app', async () => {
  for (const p of ['/..%2fpackage.json', '/%2e%2e/package.json', '/..%5cpackage.json']) expect((await fetch(base + p)).status).toBe(404)
})
it('no longer has a league, and accepts no data', async () => {
  expect((await fetch(`${base}/api/league?code=OPEN`)).status).toBe(404)
  expect((await fetch(`${base}/api/score`, { method: 'POST', body: '{}' })).status).toBe(405)
})
it('rejects a malformed address without crashing', async () => { expect((await fetch(`${base}/%zz`)).status).toBe(400) })
