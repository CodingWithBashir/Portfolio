# CodingWithBashir

Personal portfolio for Bashir: full-stack developer and AI engineer, based in Kigali, Rwanda.
Live target: **https://codingwithbashir.is-a.dev**

## Stack

| Layer    | Tools                                                                 |
| -------- | --------------------------------------------------------------------- |
| Client   | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, next-themes, lucide-react, Fontsource (self-hosted fonts) |
| Server   | Node.js 22, Express 5, TypeScript, Zod (validation), Helmet, express-rate-limit, CORS |

## Structure

```
client/   Next.js app (UI, pages, styling). Talks to the API only through /api/*.
server/   Express API (content data, contact endpoint, security middleware).
```

- `server/src/data/content.ts` is the **single source of truth** for projects, courses, certificates, services and stats. Edit it to update the site.
- `client/next.config.ts` forwards `/api/*` to the Express server, so the browser never needs to know the API address.

## Run locally

Two terminals:

```bash
# 1. API (port 4000)
cd server
npm install
cp .env.example .env   # optional
npm run dev

# 2. Website (port 3000)
cd client
npm install
cp .env.example .env.local   # optional, points Next at the API
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
cd server && npm run typecheck
cd client && npx tsc --noEmit && npm run lint && npm run build
```

## Before launch

- Replace every item marked **Sample** in `server/src/data/content.ts` with real projects, case studies, courses and certificates. Do not publish invented metrics.
- Confirm the contact email and social links in the same file.
- Add a real CV PDF if you want a download button.
- Set `CORS_ORIGINS` to your production site URL and `API_INTERNAL_URL` to the API's internal address.
- Set `CONTACT_WEBHOOK_URL` to forward enquiries to email or a CRM. Messages are also appended to `server/data/messages.ndjson` (git-ignored).

## Design principles

- Dark-first with a fully designed light theme, both checked for WCAG 2.2 AA contrast.
- Bento-style layout on desktop that stacks cleanly on phones.
- One accent colour, a display face for headlines and a mono face for metadata.
- Case studies follow problem → approach → outcome.
- Keyboard-first: visible focus rings, skip link, labelled form fields, and reduced-motion support.
- No heavy 3D or autoplay video, to keep it fast on mobile networks.

## Licence

MIT. See [LICENSE](LICENSE).
