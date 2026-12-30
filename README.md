# Arc Alter

Marketing site for [arcalter.com](https://arcalter.com). This is an Astro static site deployed as a Cloudflare Worker with static assets (`arc-alter-site`).

## Requirements

- Node.js 22 (see `.node-version` and `package.json` `engines`)

## Local development

```bash
npm ci
npm run dev
```

## Production build

```bash
npm ci
npm run build:production
```

`npm run build:production` sets `SITE_URL=https://arcalter.com` and `SITE_INDEXING=true`, writes the site to `dist/`, and copies `cloudflare/_headers` to `dist/_headers`.

The Worker serves those static assets and handles `POST /api/chat` with Workers AI. Local `astro preview` does not run that API. After a production build, use `npx wrangler dev` to exercise the assistant.

The assistant uses a global Workers KV counter for the daily cap. The hard limits are 6,000 Workers AI neurons and 400 messages per UTC day. Because KV is eventually consistent, the Worker stops at 5,250 neurons or 350 messages. It also limits traffic to 6 requests per IP per minute and 12 requests site-wide per minute. Chat text is not stored. If the KV read or write fails, the assistant returns the contact fallback and does not continue.

## Deploy

Cloudflare Workers Builds is connected to this repository. The dashboard build command is empty, so Wrangler runs the build from `wrangler.jsonc`:

```jsonc
"build": { "command": "npm ci && npm run build:production" }
```

- A push to `main` runs `npx wrangler deploy` and publishes production.
- A push to any other branch runs `npx wrangler versions upload`, which uploads a non-production preview version.

Do not add routes or custom domains in `wrangler.jsonc`. `arcalter.com` and `www.arcalter.com` are already attached to the Worker in Cloudflare.

## Rollback

If a production deploy needs to be undone:

1. Cloudflare dashboard: **Workers & Pages** → **arc-alter-site** → **Deployments**, then roll back to the previous version.
2. Or from a machine logged into the account: `npx wrangler rollback <version-id>`
