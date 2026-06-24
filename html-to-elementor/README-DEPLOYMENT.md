# Deployment Guide — HTML to Elementor API

This is the hosted conversion engine. **You** deploy it once; your users just
install the WordPress plugin and point it at your API URL (and optional API key).

The service exposes:

- `POST /api/convert` — `{ html, title, domain }` → Elementor template JSON
- `GET /api/health` — health check (always public)
- `POST /api/feedback` — `{ html, issue, domain }`

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | no | Port to listen on (default `3000`). |
| `API_KEY` | recommended | If set, every request (except `/api/health`) must send `Authorization: Bearer <API_KEY>`. If unset, the API is open (development only). |
| `ALLOWED_ORIGINS` | no | Comma-separated list of allowed CORS origins. If unset, all origins are allowed. |

Copy `.env.example` to `.env` and fill in values.

Built-in protections: **rate limiting** of 30 requests/minute/IP and a 5MB HTML
body cap.

---

## Option 1 — DigitalOcean App Platform (easiest)

1. Push this `html-to-elementor/` project to a GitHub repo.
2. In DigitalOcean, go to **Apps → Create App** and select your repo/branch.
3. App Platform auto-detects Node. Set the commands if prompted:
   - **Build command:** `npm install && npx tsc`
   - **Run command:** `node dist/server/index.js`
   - **HTTP port:** `3000`
4. Add environment variables under **Settings → App-Level Environment Variables**:
   - `API_KEY` = a long random string
   - `ALLOWED_ORIGINS` = `https://your-wordpress-site.com`
5. Deploy. Your API URL will look like `https://your-app.ondigitalocean.app`.
6. Verify: `curl https://your-app.ondigitalocean.app/api/health`

> Playwright needs Chromium. If the buildpack image lacks system libraries,
> deploy via the included **Dockerfile** instead (App Platform supports
> Dockerfile deployments — choose "Dockerfile" as the build strategy).

---

## Option 2 — VPS with Docker (most control)

On any Ubuntu VPS with Docker installed:

```bash
# 1. Clone your repo and enter the Node project
git clone https://github.com/youruser/yourrepo.git
cd yourrepo/html-to-elementor

# 2. Build the image (uses the included Dockerfile with system Chromium)
docker build -t html-to-elementor .

# 3. Run it
docker run -d --name htel \
  -p 3000:3000 \
  -e API_KEY="a-long-random-secret" \
  -e ALLOWED_ORIGINS="https://your-wordpress-site.com" \
  --restart unless-stopped \
  html-to-elementor

# 4. Verify
curl http://localhost:3000/api/health
```

Put it behind Nginx + HTTPS (recommended):

```nginx
server {
    server_name api.yourdomain.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_read_timeout 130s;
    }
}
```

Then run `sudo certbot --nginx -d api.yourdomain.com` to get a free TLS cert.
Your API URL is `https://api.yourdomain.com`.

---

## Option 3 — Railway.app (free tier available)

1. Create a project at [railway.app](https://railway.app) → **Deploy from GitHub repo**.
2. Set the **Root Directory** to `html-to-elementor`.
3. Railway detects the Dockerfile automatically and builds it.
   (If using Nixpacks instead: Build `npm install && npx tsc`, Start `node dist/server/index.js`.)
4. Under **Variables**, add:
   - `API_KEY` = a long random string
   - `ALLOWED_ORIGINS` = `https://your-wordpress-site.com`
5. Under **Settings → Networking**, click **Generate Domain** to get a public URL.
6. Verify: `curl https://your-app.up.railway.app/api/health`

---

## Connecting the WordPress plugin

1. Install and activate the **HTML to Elementor** plugin (and Elementor).
2. Go to **HTML to Elementor** in the WP admin sidebar → **Settings**.
3. Set **API URL** to your deployed URL (e.g. `https://api.yourdomain.com`).
4. Set **API Key** to the same value as the server's `API_KEY` (if you set one).
5. Save. Paste HTML and click **Convert to Elementor**.
