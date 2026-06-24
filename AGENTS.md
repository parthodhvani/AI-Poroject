# AGENTS.md

## Project overview

This repository contains a **production-ready HTML → Elementor JSON converter**.

- `html-to-elementor/` — TypeScript Node service (Fastify API + Playwright-based
  converter library). This is the main application.
- `wordpress-plugin/html-to-elementor/` — a WordPress plugin (PHP) that calls the
  Node API and saves the returned template into the Elementor library. It is
  installed into a WordPress site; there is no build step.

## html-to-elementor service

Standard commands live in `html-to-elementor/package.json` scripts and the
project `README.md`. In short, run them from the `html-to-elementor/` directory:

- Run API (dev): `npm run dev` (Fastify on port `3000`)
- Tests: `npm test` (Jest)
- Build: `npm run build` (tsc → `dist/`)
- Run compiled API: `npm start`

API endpoints: `POST /api/convert`, `GET /api/health`, `POST /api/feedback`.

## Cursor Cloud specific instructions

- All Node commands MUST be run from the `html-to-elementor/` subdirectory, not
  the repo root (the repo root has no `package.json`).
- The converter loads HTML in **headless Chromium via Playwright** to read
  computed styles. The Chromium browser binary is NOT covered by `npm install`;
  it is installed separately with `npx playwright install --with-deps chromium`.
  The update script handles this, but if conversions fail with a "browser
  executable doesn't exist" error, re-run that command from `html-to-elementor/`.
- `npm run dev` runs via `ts-node`; it does not hot-reload. After editing `src/`,
  restart the dev process to pick up changes.
- `tests/converter.test.ts` launches a real browser per test, so the Jest
  timeout is raised (see `jest.config.js`). Expect the suite to take a few
  seconds; this is normal, not a hang.
- `POST /api/feedback` writes `feedback-log.json` into the current working
  directory (gitignored).
- The WordPress plugin is plain PHP/JS/CSS with no build step. It points at the
  Node API via the `htel_api_url` option (default `http://localhost:3000`). It
  cannot be exercised without a running WordPress + Elementor install, which is
  out of scope for local API/library development.
