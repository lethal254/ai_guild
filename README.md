# AI Guild

A gamified community app for a workplace AI Guild. The crew learns, builds, shares, and gets recognized. Inside the app, XP is paid in doubloons, activities are deeds, badges are medals, streaks are voyage weeks, streak freezes are anchors, leaderboards are the bounty board, the review queue is the captain's log, kudos is raising a flag, and monthly challenges are quests.

This MVP covers sign-in, deed logging with a host/admin review queue, doubloons, ranks, medals, voyages, seasons, bounty boards, flags, quests, and crew cards. Microsoft Teams bot/tab, duels, team battles, bounties, and a team leaderboard are left as extension points.

All seed names, emails, and links are fictional sample data.

## Stack

- Next.js App Router and TypeScript
- Postgres with Prisma
- Tailwind CSS
- Three.js scenes for the hero ship, promotion chest, and season globe
- Web Audio sound effects, muted by default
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
- `npm test` doubloon, rank, voyage, cap, medal, and pirate display-name tests
- `npx prisma db seed` reload sample data

## Game rules

Doubloon amounts, weekly/season caps, rank thresholds, and medal list live in `src/config/game.ts`. Rank slugs and thresholds are unchanged. Display names are the pirate ranks: Deckhand, Swabbie, Sailor, Boatswain, Quartermaster, Captain, Pirate Legend.

- Every doubloon claim needs proof and host/admin approval.
- Caps can still approve a deed with 0 doubloons.
- Lifetime rank never resets or goes down. Sailor starts at 500 doubloons.
- Seasons are calendar quarters. Season boards reset each quarter.
- Weekly voyages have 2 anchors per season. Missing a week never costs doubloons.
- Flags feed the Most helpful board and award no doubloons.
- Crew can opt out of the bounty board.

## Theme, 3D, and sound

Pirate illustrations live in `public/assets/pirate/` as optimized WebP files. Three.js scenes lazy-load, cap pixel ratio, and fall back to still art when WebGL is missing, the device is low-power, or reduced motion is on.

Sound is synthesized in the browser. See `public/sounds/LICENSES.md`. Sound starts muted. A one-time prompt offers to turn it on. Preferences live in `localStorage`.

## Auth

`src/lib/auth` is the swap point for later org sign-in. Guild pages only call `getCurrentUser()`.

## Open decisions

- Outbound email provider for magic links
- Whether 2026 activity should count toward 2027 seasons (seed stores it on a 2026 Q4 history season)
- When to replace magic links with org SSO
- Whether recorded CC0 sound files should replace the synthesized effects later
