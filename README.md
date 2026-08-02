# Pluck

> /plʌk/ · verb. To take quickly and cleanly. Also us.

**Live at [pluck-enn.pages.dev](https://pluck-enn.pages.dev/)**

A clean, fast, ad-free TikTok downloader. Paste a link and the download starts on its own. No sign-up, no watermarks, no clutter.

TikTok only. Other platforms are rejected with a clear message.

- `frontend/` · Next.js 15 + TypeScript + Tailwind ([README](frontend/README.md))
- `backend/` · FastAPI + yt-dlp ([README](backend/README.md))

The backend only reads metadata and direct CDN URLs; it never stores files. The browser downloads from TikTok's CDN directly when it can, and falls back to a streaming proxy when CORS blocks that.

## Quick start

Two terminals.

```bash
# Backend, at http://localhost:8000
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

```bash
# Frontend, at http://localhost:3000
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## License

MIT
