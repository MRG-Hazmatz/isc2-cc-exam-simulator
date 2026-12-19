<img src="./.github/signal.svg" width="100%" alt="ISC2 CC Simulator — Adaptive exams  /  Domain practice" />

# ISC2 CC Exam Simulator

[![Deploy to GitHub Pages](https://github.com/MRG-Hazmatz/isc2-cc-exam-simulator/actions/workflows/deploy.yml/badge.svg)](https://github.com/MRG-Hazmatz/isc2-cc-exam-simulator/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Questions](https://img.shields.io/badge/questions-250-22d3ee)](src/data/questions.js)

An unofficial, adaptive practice-exam simulator for the **ISC2 Certified in Cybersecurity (CC)** certification.

It mirrors the real testing experience — computer-adaptive difficulty, a 120-minute clock, no going back — and adds the study tools the real exam doesn't give you: untimed practice by domain, explanations on every question, and progress tracking that points you at your weakest area.

### 🔗 [**Try it live →**](https://mrg-hazmatz.github.io/isc2-cc-exam-simulator/)

No install, no account, no data leaves your browser.

<!-- Optional: add a screenshot to make the repo pop.
     Save one to docs/screenshot.png, then uncomment the line below. -->
<!-- ![The exam simulator in action](docs/screenshot.png) -->

---

## Why this exists

I built this to prepare for my own CC exam, and it gave me real confidence going into test day. This is the cleaned-up and expanded version — a free, genuinely useful study tool for anyone else sitting the CC.

## Features

- **⏱ Timed mock exam** — 100 questions, 120-minute timer, and **computer-adaptive testing (CAT)**: question difficulty tracks your running accuracy, like the real exam.
- **🎲 A different exam every time** — each mock is a fresh, blueprint-weighted draw from a bank of **250 questions**, so retakes aren't the same test reshuffled.
- **🎚 Two exam modes** — *Study mode* reveals the answer and explanation after each question at your own pace; *Strict mode* withholds all feedback until you finish, for a true dry run.
- **📚 Practice mode** — untimed, pick a single domain (or Mixed), instant feedback, and free navigation between questions. The day-to-day study mode.
- **📈 Progress tracking** — every completed mock is saved locally: score trend, per-domain mastery across all attempts, and a one-click **"drill your weakest domain"**.
- **💡 An explanation on every question** — learn *why* an answer is right, not just which one it is.
- **⌨️ Keyboard-driven** — `A`/`B`/`C`/`D` (or `1`–`4`) to answer, `Enter` to confirm and continue.
- **🌗 Light & dark themes**, a responsive layout that works on a phone, and a copyable/downloadable score report.
- **🔒 Fully local** — no account, no backend, no analytics. Progress lives in your browser's `localStorage`.

## Exam domains (weighted to the official blueprint)

Each timed mock samples 100 questions in these proportions:

| Domain | Blueprint weight | In the bank |
| --- | --- | --- |
| Security Principles | 26% | 65 |
| Business Continuity, Disaster Recovery & Incident Response | 10% | 25 |
| Access Controls | 22% | 55 |
| Network Security | 24% | 60 |
| Security Operations | 18% | 45 |
| **Total** | **100%** | **250** |

## Tech stack

- **React 18** + **Vite** — fast dev server, small production bundle
- Plain CSS custom properties for theming (no UI framework, no runtime CSS dependency)
- No backend, no tracking — a purely static site

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

```bash
npm run build     # static production site in dist/
npm run preview   # serve that build locally
```

## Deployment

The included GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) builds and publishes to **GitHub Pages** on every push to `main`.

If you fork this:

1. Update `base` in [`vite.config.js`](vite.config.js) to match your repo name.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main` — your site lands at `https://<your-username>.github.io/<repo-name>/`.

## Project structure

```
src/
  data/
    questions.js   # the 250-question bank
    domains.js     # domains, colors, official blueprint weights
  lib/
    cat.js         # adaptive selection + blueprint-weighted exam assembly
    storage.js     # localStorage persistence (progress, theme, settings)
    time.js        # timer formatting
  components/      # QuestionView, ThemeToggle, Disclaimer, ErrorBoundary
  screens/         # Intro (hub), Exam, Results, Practice, Progress
  App.jsx          # mode router + shared state
```

## Contributing questions

The bank is a plain array in [`src/data/questions.js`](src/data/questions.js). Each entry:

```js
{ id: 251, domain: "Network Security", diff: 2,
  q: "Question text?",
  opts: ["Option A", "Option B", "Option C", "Option D"],
  ans: 1,                 // index (0-3) of the correct option
  exp: "Why that answer is correct." }
```

Give each question a unique `id`, keep exactly four options, and set `diff` from 1 (easy) to 3 (hard). A dev-time validator logs any malformed entry to the console when you run `npm run dev`.

Please only submit **original** questions. Do not copy material from the real exam or from paid question banks.

## Disclaimer

This is an **independent, unofficial** study tool. It is **not affiliated with, endorsed by, or sponsored by ISC2**. "ISC2" and "Certified in Cybersecurity" are trademarks of their respective owner. All practice questions are **original**, written for study purposes, and are **not** reproduced from the actual certification exam. Performance here does not guarantee any particular result on the real exam.

## License

[MIT](LICENSE) © 2026 Hrithik Rayapati

---

<sub>[MRG-Hazmatz](https://github.com/MRG-Hazmatz) &nbsp; / &nbsp; [GRC ISO Auditor](https://github.com/MRG-Hazmatz/grc-auditor) &nbsp; · &nbsp; [DPlearn](https://github.com/MRG-Hazmatz/dplearn) &nbsp; · &nbsp; [CC Simulator](https://github.com/MRG-Hazmatz/isc2-cc-exam-simulator)</sub>
