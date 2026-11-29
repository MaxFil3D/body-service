# BodyService

**A minimalist, zero-backend, open-source preventive health maintenance tracker — like a car service book (*LubeLogger*) for your body.**

No accounts. No cloud. No trackers. No medical diagnoses. Just a clean `%` countdown to your next routine checkups (dental, vision, blood work, vaccinations, skin, etc.), stored **100% locally in your browser**.

---

## Live Demo
- **Web App (PWA):** `https://maxfil3d.github.io/body-service/` *(installable on mobile & desktop, works offline)*

---

## Key Features
- **100% Local-First & Private:** All data lives in `localStorage`. Zero external APIs, zero analytics, zero telemetry.
- **Evidence-Based Presets:** Quick-start profiles with preventive checkup intervals inspired by Canadian (CTFPHC), Ukrainian (MOH), and WHO preventive guidelines — fully customizable.
- **Visual Maintenance Progress:** Clear `%` progress bars and status badges (*OK*, *Due Soon*, *Overdue*) for every checkup.
- **Calendar Reminders (`.ics`):** One-click RFC 5545 `.ics` export with built-in alarm reminders for Google Calendar, Apple Calendar, or Outlook.
- **Full JSON Backup & Restore:** Export your entire service book to a `.json` file anytime and restore on any device.
- **Bilingual (`EN / UA`):** Instant language switcher between English and Ukrainian.
- **Dual Theme (`Vader Cockpit` Dark / `Imperial White` Light):** Clean, calm HUD-inspired interface designed for both mobile and desktop.

---

## Tech Stack
- **Vite 7** + **React 19** + **TypeScript** + **Tailwind CSS 4**
- **Vitest** (15 unit tests covering interval scheduling, `.ics` generation, and JSON storage validation)
- **Zero runtime backend** — deploys anywhere static files are hosted (GitHub Pages, Cloudflare Pages, Netlify, or local file server)

---

## Local Development

```bash
pnpm install
pnpm dev
```

### Run Tests & Build

```bash
pnpm typecheck
pnpm test
pnpm build
```

---

## Disclaimer
BodyService is a personal scheduling and reminder tool only. It does **not** provide medical advice, diagnoses, or treatment recommendations. Always consult a qualified healthcare professional regarding your personal screening schedule.

---

## Українською
**BodyService** — безкоштовна open-source сервісна книжка ТО для вашого тіла без серверів, акаунтів і збору даних. Усе зберігається локально у браузері з експортом у `.json` та нагадуваннями `.ics` для календаря.

---

## License
[MIT](LICENSE) © 2026 MaxFil3D
