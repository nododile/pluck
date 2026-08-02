# Pluck Backend

FastAPI service that wraps `yt-dlp`. TikTok links only. Stateless, no database, in-memory cache + per-IP rate limiting.

## Running locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive docs at http://localhost:8000/docs.

## API

**`POST /extract`** takes `{"url": "https://www.tiktok.com/@user/video/123"}` and returns the title, author, duration, thumbnail, and a single best-quality download option. Non-TikTok URLs get a `422` before yt-dlp is invoked.

The frontend reads `needs_proxy` on that option: `false` means use the CDN URL as a direct `<a download>` link, `true` means route through `/proxy`.

**`GET /proxy?url=...&filename=...`** streams the upstream URL to the client without storing anything. Only known TikTok CDN hosts are allowed. Forwards `Range` headers so pause/resume works.

**`GET /health`** returns `{"status": "ok", "cached_entries": N}`.

## Configuration

Environment variables (see `.env.example`):

| Variable | Default | Purpose |
|---|---|---|
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS allowlist. |
| `RATE_LIMIT_PER_MINUTE` | `30` | Per-IP requests/minute on `/extract` and `/proxy`. |
| `CACHE_TTL_SECONDS` | `600` | How long to cache metadata responses. |
| `CACHE_MAX_SIZE` | `1000` | Max cached entries before LRU eviction. |

## Keeping it working

TikTok breaks extractors regularly and `yt-dlp` ships fixes within days, so keep it current:

```bash
pip install --upgrade yt-dlp
```

Worth a weekly cron in production.

## Deploying

The included `Dockerfile` builds a slim image:

```bash
docker build -t pluck-backend .
docker run -d --restart=always -p 8000:8000 --env-file .env pluck-backend
```

The cache and rate limiter are process-local. Running multiple workers means swapping `TTLCache` and `slowapi`'s storage for Redis.
