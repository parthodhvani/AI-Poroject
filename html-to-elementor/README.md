# HTML to Elementor JSON Converter

Production-ready service that converts arbitrary HTML (from ChatGPT, Claude, v0,
Lovable, Bootstrap, etc.) into a native Elementor page template JSON.

## How it works

1. **Parser** (`src/parser`) — loads HTML in headless Chromium (Playwright) and
   extracts every element with its fully computed styles.
2. **Classifier** (`src/classifier`) — maps each DOM element to an Elementor
   widget type (heading, text-editor, image, button, video, divider, icon-list,
   container, html) using an ordered rule set.
3. **Mapper** (`src/mapper`) — translates computed CSS into Elementor controls
   (typography, color, spacing, border, flex layout) plus responsive variants.
4. **Generator** (`src/generator`) — emits Elementor widgets/containers and wraps
   them into a complete `version: 0.4` page template.
5. **Server** (`src/server`) — Fastify API exposing `/api/convert`,
   `/api/health`, and `/api/feedback`.

## Setup

```bash
npm install
npx playwright install chromium
```

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API in dev mode (ts-node) on port 3000 |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | Run the Jest test suite |

## API

- `POST /api/convert` — body `{ html, title, domain }` → `ConversionResult`
- `GET /api/health` — `{ status, version, timestamp }`
- `POST /api/feedback` — body `{ html, issue, domain }` → `{ success }`

## WordPress plugin

See `../wordpress-plugin/html-to-elementor`. It calls this API and saves the
returned template directly into the Elementor library.
