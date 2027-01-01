# AI Guild

A gamified community app for a workplace AI Guild. Members learn, build, share, and get recognized with XP, ranks, badges, streaks, kudos, challenges, and friendly leaderboards.

This MVP covers sign-in, activity logging with a host/admin review queue, XP, ranks, badges, streaks, seasons, leaderboards, kudos, challenges, and member profiles. Microsoft Teams bot/tab, duels, team battles, bounties, and a team leaderboard are left as extension points.

All seed names, emails, and links are fictional sample data.

## Stack

- Next.js App Router and TypeScript
- Postgres with Prisma
- Tailwind CSS
- Email magic-link auth, with local demo sign-in

## Setup

1. Start Postgres. With Docker:

```bash
docker compose up -d
```

Or point `DATABASE_URL` at any Postgres 16 database.

2. Copy env and install:

```bash
cp .env.example .env
npm install
```

3. Create tables and seed:

```bash
npx prisma migrate dev
npx prisma db seed
```

4. Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With `AUTH_DEV_LOGIN=true`, use the local demo roster. Mira Quill is the sample admin, Jonah Hale and Casey Brooks are hosts.

Magic links are printed in the server log. Local mode also shows the link on the sign-in page. Outbound email is not wired yet.

## Scripts

- `npm run dev` start the app
- `npm run build` production build
- `npm test` XP, rank, streak, cap, and badge tests
- `npx prisma db seed` reload sample data

## Game rules

XP amounts, weekly/season caps, rank thresholds, and badge list live in `src/config/game.ts`.

- Every XP claim needs proof and host/admin approval.
- Caps can still approve an activity with 0 XP.
- Lifetime rank never resets or goes down. Builder starts at 500 XP.
- Seasons are calendar quarters. Season boards reset each quarter.
- Weekly streaks have 2 freezes per season. Missing a week never costs XP.
- Kudos feed the Most Helpful board and award no XP.
- Members can opt out of leaderboards.

## Auth

`src/lib/auth` is the swap point for later org sign-in. Guild pages only call `getCurrentUser()`.

## Open decisions

- Outbound email provider for magic links
- Exact rank names between Builder and Guild Sage
- Whether 2026 activity should count toward 2027 seasons (seed stores it on a 2026 Q4 history season)
- When to replace magic links with org SSO
