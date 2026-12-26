// Opens the real desktop app and checks that it starts and works. Run: npm run build && npm run test:desktop
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron } from 'playwright-core'

const profile = mkdtempSync(join(tmpdir(), 'ltg-')) // never touch a real person's saved progress
const app = await _electron.launch({ args: ['.', `--user-data-dir=${profile}`] })
try {
  const page = await app.firstWindow(); const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.getByLabel('What should we call you?').fill('Asha')
  await page.getByRole('button', { name: 'Start my first lesson' }).click()
  await page.getByRole('button', { name: 'Leave lesson' }).click()
  await page.locator('nav').getByRole('button', { name: 'Score' }).click()
  await page.getByText('Scored on sense, not size').waitFor()
  await page.reload(); await page.locator('nav').waitFor() // the name was saved
  await page.locator('nav').getByRole('button', { name: 'You' }).click(); await page.getByRole('button', { name: 'Save a backup' }).click()
  await page.getByText('Lock your backup').waitFor() // encryption works inside the desktop app
  assert.deepEqual(errors, [])
  console.log('Desktop app starts, works and saves')
} finally { await app.close() }
