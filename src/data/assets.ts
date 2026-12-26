import type { ClassId } from '../engine/types.ts'

export interface Asset {
  id: ClassId
  name: string
  short: string
  what: string
  pays: string
  watch: string
  check: string[]
  places: { label: string; url: string }[]
}

const GROWW_MF = { label: 'Groww mutual funds', url: 'https://groww.in/mutual-funds' }
const COIN = { label: 'Zerodha Coin', url: 'https://coin.zerodha.com/mf' }
const UPSTOX = { label: 'Upstox mutual funds', url: 'https://upstox.com/mutual-funds/' }
const ETFS = { label: 'Groww ETFs', url: 'https://groww.in/etfs' }

/** Order fixes each colour. Do not reorder: neighbouring colours were checked for colour-blind readers. */
export const ASSETS: Asset[] = [
  {
    id: 'liquid', name: 'Liquid funds and savings', short: 'Liquid',
    what: 'Very short loans to banks and the government. Money you can take out in a day or so.',
    pays: 'Small, steady interest.', watch: 'Grows slowly. Inflation can eat most of the gain.',
    check: ['It says "liquid" or "overnight" in the name', 'Direct plan, growth option', 'Low expense ratio'],
    places: [GROWW_MF, COIN, UPSTOX],
  },
  {
    id: 'fixed', name: 'Fixed deposits, PPF and post office schemes', short: 'FD & PPF',
    what: 'You lend to a bank or the government at a rate fixed or announced in advance.',
    pays: 'Interest you can predict.', watch: 'Locked in. PPF runs 15 years and NSC runs 5, so match it to when you need the money.',
    check: ['Bank deposits are insured up to ₹5 lakh per bank by DICGC', 'The lock-in ends before you need the money', 'Interest is taxed for FDs, tax-free for PPF'],
    places: [{ label: 'India Post schemes', url: 'https://www.indiapost.gov.in' }],
  },
  {
    id: 'bonds', name: 'Government and high-grade bonds', short: 'Bonds',
    what: 'Loans to the government or strong companies, held directly or through a fund.',
    pays: 'Regular interest, plus small price moves.', watch: 'Prices dip when interest rates rise. High yields mean a real chance of not being paid back.',
    check: ['Mostly government or AAA-rated', 'Duration is no longer than your own timeline', 'Be suspicious of unusually high yields'],
    places: [{ label: 'RBI Retail Direct', url: 'https://rbiretaildirect.org.in' }, GROWW_MF, COIN],
  },
  {
    id: 'gold', name: 'Gold ETFs and gold funds', short: 'Gold',
    what: 'Funds that hold real gold in a vault, so there are no making charges and no locker.',
    pays: 'Only a rise in price. Gold pays no interest.', watch: 'Can go nowhere for years. It is a balancer, not the engine.',
    check: ['It tracks the domestic gold price', 'Low expense ratio', 'Regulated ETF or fund, not unregulated "digital gold"'],
    places: [ETFS, COIN],
  },
  {
    id: 'large', name: 'Large-company index funds', short: 'Large companies',
    what: 'A slice of India\'s biggest companies in one fund, such as those in the Nifty 50.',
    pays: 'Company growth and dividends, over years.', watch: 'Can fall by half in a bad year. Only for money you can leave alone.',
    check: ['It tracks the Nifty 50, Sensex or Nifty 100', 'Direct plan, low expense ratio', 'Low tracking error'],
    places: [GROWW_MF, COIN, UPSTOX],
  },
  {
    id: 'mid', name: 'Mid-size company funds', short: 'Mid-size',
    what: 'Companies ranked roughly 101 to 250 by size. Room to grow, and less proven.',
    pays: 'Growth, with bigger swings.', watch: 'Falls harder than large companies and can take longer to come back.',
    check: ['A broad index such as the Nifty Midcap 150', 'You are fine not touching it for 7 years or more', 'Not picked on last year\'s return alone'],
    places: [GROWW_MF, COIN, UPSTOX],
  },
  {
    id: 'world', name: 'International funds', short: 'World',
    what: 'Companies outside India, so everything does not depend on one country.',
    pays: 'Growth abroad, plus currency moves.', watch: 'Some funds pause new money when they reach overseas limits. Tax rules differ from Indian shares.',
    check: ['Broad index rather than one theme', 'It is open for new investment', 'If it is an ETF, the price is close to its underlying value (NAV)'],
    places: [GROWW_MF, ETFS],
  },
]
export const ASSET = Object.fromEntries(ASSETS.map(a => [a.id, a])) as Record<ClassId, Asset>
