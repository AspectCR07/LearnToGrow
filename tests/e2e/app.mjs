// Uses the built app the way a person would, in a real browser. Run: npm run build && npm run test:app
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createApp } from '../../server/server.ts'
import { LESSONS } from '../../src/data/lessons.ts'

const SHOTS = 'test-results'
const SIZES = { 'small phone': [320, 640], phone: [390, 844], tablet: [820, 1180], desktop: [1280, 800] }
mkdirSync(SHOTS, { recursive: true })
const server = createApp(); await new Promise(r => server.listen(0, r))
const url = `http://localhost:${server.address().port}/`
const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? 'msedge' })
const problems = []

async function check(name, [width, height], start, steps) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  if (start) await ctx.addInitScript(s => { localStorage['banyan.v1'] ??= s }, start)
  const page = await ctx.newPage(); page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', e => errors.push(`crash: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`) })
  const fits = async where => { if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errors.push(`${where} is wider than the screen`) }
  try { await page.goto(url); await steps(page, fits) } catch (e) { errors.push(e.message.slice(0, 600)) }
  if (errors.length) { problems.push(`${name}\n    ${errors.join('\n    ')}`); await page.screenshot({ path: `${SHOTS}/${name.replace(/\W+/g, '-')}.png`, fullPage: true }).catch(() => {}) }
  console.log(`${errors.length ? 'FAIL' : 'ok  '} ${name}`)
  await ctx.close()
}

async function play(page, lesson, fits) {
  for (const [i, c] of lesson.cards.entries()) {
    const card = page.locator('.card')
    if (c.t === 'pick') await card.locator('.option').nth(c.answer).click()
    if (c.t === 'sort') for (const [, b] of c.items) await card.locator('.bucket button').nth(b).click()
    if (c.t === 'order') for (const s of c.steps) await card.getByRole('button', { name: s, exact: true }).click()
    if (c.t === 'flow') for (let n = 1; n < c.steps.length; n++) await card.locator('.btn').click()
    if (c.t === 'play') await card.getByRole('slider').press('ArrowRight')
    await fits(`${lesson.id} card ${i + 1}`)
    await page.getByRole('button', { name: 'Continue' }).click()
  }
  assert.match(await page.innerText('.finish'), /Every answer right/, lesson.id)
}
const tab = (page, name) => page.locator('nav').getByRole('button', { name }).click()

async function journey(page, fits) {
  await page.getByLabel('What should we call you?').fill('Asha')
  await page.getByRole('button', { name: 'Start my first lesson' }).click()
  await play(page, LESSONS[0], fits)
  await page.getByRole('button', { name: 'Continue' }).click(); await fits('Learn')

  await tab(page, 'Plan'); await page.getByRole('button', { name: 'Build my plan' }).click()
  const next = () => page.getByRole('button', { name: 'Next' }).click()
  await next(); await next()
  await page.getByLabel('Savings you have now').fill('200000'); await page.getByLabel('You could add each month').fill('5000'); await next()
  await page.getByLabel('Rent, food, bills and the rest').fill('20000'); await page.getByLabel('Emergency money already').fill('60000'); await next()
  for (const answer of ['Mostly steady', 'Wait it out', 'A few bumps']) { await page.getByRole('button', { name: answer }).click(); await page.waitForTimeout(400) }
  await page.getByRole('button', { name: 'No', exact: true }).click(); await page.getByRole('button', { name: 'Show my plan' }).click()
  await page.getByText('Your mix, Asha').waitFor(); await fits('Plan')
  for (const chip of await page.locator('.chips button').all()) { await chip.click(); await fits('Plan example') }
  await page.getByRole('button', { name: 'Back to mine' }).click()
  await page.locator('.slices button').first().click(); await fits('Investment details')
  await page.getByRole('button', { name: /record/i }).click()

  await page.getByLabel('What did you invest in?').fill('A very long fund name to see if it still fits on screen')
  await page.getByLabel('Amount invested').fill('10000000000'); await page.getByRole('button', { name: 'Save' }).click()
  await page.getByText('How you are spread').waitFor(); await fits('My tree')
  await page.getByRole('button', { name: 'Check a stock' }).click(); await page.getByLabel('NSE symbol').fill('INFY'); await page.keyboard.press('Escape')

  await tab(page, 'Score'); await fits('Score')
  const main = await page.innerText('main')
  assert.match(main, /Smart Score \d+/); assert.doesNotMatch(main, /league/i)

  await tab(page, 'Learn'); await page.getByRole('button', { name: 'One-question recall' }).click()
  await page.locator('dialog .option').first().click(); await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.getByRole('button', { name: 'Ride the storm' }).click()
  for (let y = 0; y < 10; y++) await page.locator('footer .btn').nth(y % 3 === 2 ? 0 : 1).click()
  await fits('Storm'); await page.getByRole('button', { name: 'Finish', exact: true }).click()

  await tab(page, 'You'); await fits('You')
  await page.getByRole('button', { name: 'Save a backup' }).click(); await fits('Lock backup')
  await page.getByLabel(/^Password/).fill('mango river 42'); await page.getByLabel('Same password again').fill('mango river 43')
  await page.getByRole('button', { name: 'Encrypt and save' }).click(); await page.getByText('passwords are different').waitFor()
  await page.getByLabel('Same password again').fill('mango river 42')
  const wait = page.waitForEvent('download'); await page.getByRole('button', { name: 'Encrypt and save' }).click()
  const backup = readFileSync(await (await wait).path())
  assert.doesNotMatch(backup.toString(), /Asha|holdings|mango/, 'the backup can be read without the password')
  const file = page.locator('input[type=file]')
  await file.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"v":1,"lessons":{},"days":[],"holdings":[null],"profile":{}}') })
  await page.getByText('Nothing was changed').waitFor()
  await page.getByRole('button', { name: 'Erase everything' }).click(); await page.getByRole('button', { name: 'Tap again' }).click()
  await file.setInputFiles({ name: 'good.json', mimeType: 'application/json', buffer: backup })
  await page.getByLabel(/^Password/).fill('wrong password'); await page.getByRole('button', { name: 'Unlock and restore' }).click()
  await page.getByText('Wrong password').waitFor(); await fits('Unlock backup')
  await page.getByLabel(/^Password/).fill('mango river 42'); await page.getByRole('button', { name: 'Unlock and restore' }).click()
  await page.getByText('Backup restored').waitFor()
  await page.reload(); await tab(page, 'My tree'); await page.getByText('A very long fund name').waitFor()
}

const jobs = Object.entries(SIZES).map(([name, size]) => () => check(`whole app on a ${name}`, size, null, journey))
const player = JSON.stringify({ v: 1, name: 'Asha', lessons: {}, days: [], holdings: [] })
for (const l of LESSONS) jobs.push(() => check(`lesson ${l.id}`, SIZES['small phone'], player, async (page, fits) => {
  await page.locator('.unit').getByRole('button', { name: l.title }).click(); await play(page, l, fits)
}))
jobs.push(() => check('damaged save on the device', SIZES.phone, '{"v":1,"name":"Asha","lessons":null,"days":[],"holdings":[]}', async page => { await page.getByText('Learn To Grow').first().waitFor() }))

await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()() }))
await browser.close(); server.closeAllConnections(); server.close()
if (problems.length) { console.error(`\n${problems.length} failed\n  ${problems.join('\n  ')}`); process.exit(1) }
console.log('\nEverything passed')
