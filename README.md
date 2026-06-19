# 🧭 Bazi Compass

**Your Four Pillars, decoded for real life.**

A modern Bazi (八字 / Chinese Four Pillars of Destiny) horoscope web app — built for
Gen Z living far from home in big cities, navigating the normal uncertainties of
career, love, money, belonging, and "am I behind?".

You enter your **birth date, birth time, and birth city**. The app calculates your
classical Four Pillars chart, shows it back to you in plain language, and then lets
you either explore the **questions people ask most** or **ask your own** — answered
through the lens of your chart.

## ✨ What it does

- **Accurate Four Pillars** — Year, Month, Day, and Hour pillars (Heavenly Stems +
  Earthly Branches), computed with the [`lunar-javascript`](https://github.com/6tail/lunar-javascript)
  ephemeris so solar terms and the sexagenary cycle are handled correctly.
- **True solar time correction** — your birth city's longitude (plus the equation of
  time) adjusts the clock time to real local solar time, which is how the Hour Pillar
  is meant to be read. Toggleable.
- **Day Master profile** — your day stem translated into an archetype (The Sun, The
  Ocean, The Mountain…) with strengths and a growth edge.
- **Five Elements balance** — a weighted reading (including hidden stems) of Wood /
  Fire / Earth / Metal / Water, showing what's strong, light, and missing.
- **Popular questions** — career & purpose, love & dating, money, stress & anxiety,
  home & belonging, "am I behind?", identity, and friendship.
- **Ask your own** — free-text questions are routed to the most relevant theme and
  answered using your actual chart.
- **Private by design** — everything is calculated in your browser. Nothing is
  uploaded or stored.

## 🛠️ Tech

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- `lunar-javascript` for the Bazi/astronomical calculations
- Zero backend — a fully static single-page app

## 🚀 Run it

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
```

## 📁 Structure

| File | What's inside |
| --- | --- |
| `src/bazi.ts` | The Four Pillars engine: stems, branches, hidden stems, element counting, true-solar-time correction. |
| `src/cities.ts` | Curated list of major world cities with longitude/timezone. |
| `src/interpret.ts` | Day Master archetypes, element meanings, and the chart-aware answer composer. |
| `src/App.tsx` | The full UI flow: hero → birth form → chart → choose → answer. |
| `src/styles.css` | The cosmic, glassmorphic, mobile-first design. |

## 🌙 A note on what this is

Bazi Compass is for reflection and self-understanding. It is not medical, legal, or
financial advice — think of it as a thoughtful mirror, not a fortune teller.
