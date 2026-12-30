# CodingWithBashir

Personal site for Bashir, full-stack developer and AI engineer, based in Kigali, Rwanda.
Live target: **https://codingwithbashir.is-a.dev**

See [FEATURES.md](FEATURES.md) for the full list of learner and admin features.

## Stack

| Layer  | Tools |
| ------ | ----- |
| Client | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, next-themes, lucide-react, Fontsource (self-hosted fonts) |
| Server | Node.js 22, Express 5, TypeScript, Zod validation, Helmet, express-rate-limit, multer (uploads), cookie-parser |
| Data   | JSON file database at `server/data/db.json` (atomic writes), files in `server/uploads/` |

## Structure

```
client/   Next.js app: pages, styling, admin screens. Calls the API only through /api/*.
server/   Express API: auth, courses, uploads, admin, contact, newsletter.
```

- `server/src/data/content.ts` holds the seed data (profile, services, first projects and courses). It is only copied into the database on first start. After that, manage content in the admin panel.
- `client/next.config.ts` forwards `/api/*` to the Express server, so the browser never needs the API address.

## Run locally

Two terminals:

```bash
# 1. API (port 4000)
cd server
npm install
cp .env.example .env     # then set ADMIN_PASSWORD to a long password
npm run dev

# 2. Website (port 3000)
cd client
npm install
npm run dev
```

Open http://localhost:3000. Sign in with the admin email and password, then go to **Admin** in the header.

## Checks

```bash
cd server && npm run typecheck
cd client && npx tsc --noEmit && npm run lint && npm run build
```

## Before launch

- **Admin password.** Set a long, unique `ADMIN_PASSWORD` in the server environment. Do not reuse it anywhere else.
- **Content.** Replace the sample certificates and stats in `server/src/data/content.ts`, and review the drafted case studies. Do not publish invented numbers.
- **Hosting.** The API needs a host with persistent disk, because the database and uploads live on disk. Serverless hosts without a volume will lose data.
- **HTTPS.** Run both services behind HTTPS. The session cookie is marked `Secure` in production.
- **CORS.** Set `CORS_ORIGINS` to your production site URL.
- **Contact webhook.** Optionally set `CONTACT_WEBHOOK_URL` to forward enquiries to email or a CRM.
- **Backups.** Back up `server/data/db.json` and `server/uploads/` regularly.

## Licence

MIT. See [LICENSE](LICENSE).
