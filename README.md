# Learn To Grow

Learn investing from zero, get a mix that fits you, and see how well you have spread your money.
Learn To Grow never holds money or places orders. It explains, suggests a mix, and links out to the places that do.

One codebase runs on the web, as a Windows/Mac/Linux app (Electron) and as an Android/iOS app (Capacitor).

## Run it

Needs Node 24 or newer.

```
npm install
npm start          # builds, then serves the app at http://localhost:8787
```

`npm start` also prints an address for phones on the same Wi-Fi.

| Command | What it does |
| --- | --- |
| `npm run dev` | Live-reloading app |
| `npm test` | Tests for the model, plan rules, scoring, streaks, lessons and server |
| `npm run test:app` | Uses the whole built app in a real browser: every screen, every lesson, four screen sizes |
| `npm run test:desktop` | Opens the desktop app and checks that it works |
| `npm run desktop` | Opens the desktop app |
| `npm run desktop:package` | Builds a portable `.exe` into `release/` |
| `npm run android:sync` | Copies the app into `android/`, ready for Android Studio |
| `npm run train` | Retrains the allocation model (Python, numpy, scikit-learn; under a minute) |

iOS needs a Mac: `npm i @capacitor/ios && npx cap add ios`.

## How the parts fit

| Folder | Contents |
| --- | --- |
| `src/data/lessons.ts` | The basic lessons, as plain data. Add one by copying another. |
| `src/data/detail.ts` | The detailed lessons with worked examples |
| `src/data/assets.ts` | The seven investment types, what to check, and where the buy links go |
| `src/engine/` | Plan, simulation, Smart Score, streaks. No screen code, so it is easy to test. |
| `ml/train.py` | Market assumptions and model training |
| `server/server.ts` | Serves the built app. No dependencies, and stores nothing. |

### The model

No public dataset of "correct" portfolios exists, so the model learns from a simulation. A slow teacher tries
3,000 mixes against 3,000 simulated market futures for each of 14,000 made-up investors. A small neural network
learns to copy it, and runs on the device. `ml/metrics.json` has the results on investors it never saw.

The network's answer then passes through fixed rules in `src/engine/allocator.ts`: emergency money first, expensive debt first,
and a ceiling on shares that is zero when the money is needed within two years.

**The output is only as good as the assumptions at the top of `ml/train.py`.** They are judgement calls, not forecasts.
Have someone qualified review them before the public relies on this.

### Smart Score

Spread 30, fit to plan 30, safety 20, knowledge 20. Amounts are never part of it, and the score is worked out on the device.
XP comes only from learning, never from investing more.

## Before a public launch in India

- **SEBI registration.** Personalised investment advice generally requires registration as an Investment Adviser. Learn To Grow suggests
  types of investment and never names a stock or fund to buy, but a personalised mix may still count. Get a securities lawyer's view.
- **Prices and prizes.** SEBI's May 2026 circular reportedly limits education platforms to market prices at least 30 days old and bars monetary
  incentives for participants. That is why there are no live prices, and why scores should not earn cash prizes. Read the circular itself.
- **Referral fees.** The buy links earn nothing. Adding commissions changes the legal position and the "earns nothing" text in the app.
- **Facts that expire.** Tax rates and rules in `lessons.ts` and `detail.ts` were checked in December 2026. Recheck after each Union Budget.
