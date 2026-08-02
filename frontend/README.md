# Pluck Frontend

Next.js 15 + TypeScript + Tailwind. One page that talks to the backend.

Deployed at [pluck-enn.pages.dev](https://pluck-enn.pages.dev/) via Cloudflare Pages.

## Deploying

`next.config.mjs` sets `output: "export"`, so `npm run build` emits a fully static `out/` directory. Nothing here needs a server.

Cloudflare Pages builds from `main` on push. The project's build configuration must be:

| Setting | Value |
|---|---|
| Root directory | `frontend` |
| Build command | `npm install && npm run build` |
| Build output directory | `out` |
| Environment variable | `NEXT_PUBLIC_API_URL=https://pluck-backend.onrender.com` |

That environment variable is not optional. `NEXT_PUBLIC_*` values are inlined into the bundle at build time, so a build without it ships a site that talks to `http://localhost:8000` and fails for every visitor.

Do not use `@cloudflare/next-on-pages` here. It builds the app for the Workers runtime and is incompatible with `output: "export"`; this app has no server-side code and needs nothing beyond static file hosting.

## Running locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The backend must be running at `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`).

## Scripts

```bash
npm run dev         # Dev server with hot reload
npm run build       # Production build
npm run start       # Run the production build
npm run type-check  # TypeScript check without emitting
npm run lint        # ESLint
```

## How the download works

[`DownloadCard.tsx`](src/components/DownloadCard.tsx) is the only interactive piece. 200ms after a TikTok link lands in the input, it calls `/extract` and hands the file straight to the browser. There is no second click; the button only pastes into an empty field or saves again. When `needs_proxy` is false the download is a plain `<a href={cdnUrl} download>` and the bytes never touch the backend.

The PWA manifest registers a `share_target`, so on Android the app appears in TikTok's Share menu and shared links land at `/?url=...` and download immediately.
