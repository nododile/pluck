# Pluck Frontend

Next.js 15 + TypeScript + Tailwind. One page that talks to the backend.

Deployed at [pluck-enn.pages.dev](https://pluck-enn.pages.dev/) via Cloudflare Pages.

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
