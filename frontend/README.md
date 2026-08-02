# Pluck Frontend

Next.js 15 + TypeScript + Tailwind. The whole UI is one page that talks to the backend.

## Running locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The backend must be running at the URL in `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`).

## Scripts

```bash
npm run dev         # Dev server with hot reload
npm run build       # Production build
npm run start       # Run the production build
npm run type-check  # TypeScript check without emitting
npm run lint        # ESLint
```

## Project structure

```
src/
├── app/
│   ├── layout.tsx       # Root layout, fonts, metadata
│   ├── page.tsx         # Single landing page
│   ├── globals.css      # Tailwind + design tokens (CSS vars for dark mode)
│   ├── manifest.ts      # PWA manifest with share_target
│   └── icon.tsx         # Generated app icon
├── components/
│   ├── Header.tsx
│   ├── Hero.tsx
│   ├── DownloadCard.tsx # The interactive crown jewel: input, paste, auto-download
│   ├── PreviewResult.tsx
│   ├── PlatformPills.tsx
│   ├── Footer.tsx
│   └── icons.tsx        # Inline SVG icons (no library bloat)
├── lib/
│   ├── api.ts           # Backend client
│   ├── url-detection.ts # TikTok URL matching
│   ├── clipboard.ts     # Clipboard API wrapper
│   └── format-utils.ts  # bytes/duration/filename helpers
└── types/
    └── index.ts         # Mirrors backend schemas
```

## Design

- **Fonts**: [Geist](https://vercel.com/font) (sans) + [Fraunces](https://fonts.google.com/specimen/Fraunces) (italic serif), via `next/font/google`. Both free.
- **Theme**: Light by default, automatic dark mode via `prefers-color-scheme`.
- **Tokens**: CSS variables in `globals.css`, mirrored in `tailwind.config.ts`. Edit one, the other follows.
- **Icons**: Hand-rolled inline SVG (`components/icons.tsx`). No dependency on lucide-react / react-icons / etc.

## Notable UX touches

1. **Auto-download** (DownloadCard.tsx): 200ms after a TikTok link appears in the input we call `/extract` and hand the file straight to the browser. No second click. The button only exists for pasting into an empty field or saving again.
2. **PWA share target** (manifest.ts + DownloadCard.tsx useEffect): install on Android, appears in TikTok's Share menu, taps land at `/?url=...` and download immediately.
3. **Clipboard auto-detect**: only show the Paste button if `navigator.clipboard.readText` is supported. Falls back gracefully on iOS Safari etc.
4. **Direct CDN handoff**: when `needs_proxy` is false, the download is a plain `<a href={cdnUrl} download>`. Bytes never touch our backend.
5. **AbortController**: typing fast cancels the previous fetch before starting a new one, and the same link never downloads twice in a row.

## Deploying

Deployed at [pluck-enn.pages.dev](https://pluck-enn.pages.dev/).

Static export works with Cloudflare Pages:

```bash
# Add to next.config.mjs:
#   output: 'export',
#   trailingSlash: true,
npm run build
# Then deploy the `out/` directory to Cloudflare Pages.
```

For now, just `npm run dev`. The priority is getting it on GitHub.
