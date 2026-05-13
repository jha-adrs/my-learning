# my-learning

Self-hosted single-user web app for tracking AI-generated roadmaps — learning a skill, training fitness, life goals, anything trackable.

- **AI-portable.** Any LLM (ChatGPT, Claude, Gemini, …) can generate roadmaps in the documented JSON or Markdown format.
- **3-state per-item tracking** with timestamps + per-track journal.
- **Single-command deploy** to any Linux VPS (Caddy + systemd + Node 20).

## Quickstart (local dev)

Prereqs: Node 20, pnpm.

```bash
pnpm install
pnpm setup:env       # writes .env from .env.example with a random SESSION_SECRET
# edit .env to set AUTH_PASSWORD
pnpm dev             # starts both servers (Hono :3000 + Vite :5173)
```

Open http://localhost:5173/.

## Deploy to a VPS

Prereqs on the VPS:

- Linux + systemd (Debian/Ubuntu tested; any systemd distro should work)
- Node 20 (LTS) on PATH at `/usr/bin/node`
- Caddy (recommended; otherwise configure your own reverse proxy with TLS)
- SSH access with sudo
- DNS A/AAAA record pointing your hostname → VPS IP

From your dev machine:

```bash
./scripts/deploy.sh user@vps.example.com learn.example.com
```

Prompts once for `AUTH_PASSWORD` (or read from `$AUTH_PASSWORD` env). On exit, the app is live at `https://learn.example.com/`.

Re-running deploys without losing data, sessions, or the `SESSION_SECRET`.

### Coexisting with other sites on the same VPS

The installer doesn't touch your Caddy (or any reverse-proxy) config by default. After deploy it prints the snippet you need to paste into your existing Caddyfile:

```bash
PORT=3010 ./scripts/deploy.sh user@vps.example.com learn.example.com
```

If you'd like the installer to fully manage a Caddy snippet under `/etc/caddy/sites/` (only sensible if you already use `import sites/*.caddy`):

```bash
MANAGE_CADDY=1 ./scripts/deploy.sh user@vps.example.com learn.example.com
```

See [docs/operations.md](docs/operations.md#deploying-alongside-existing-websites-on-the-same-vps) for details.

## What's inside

- `packages/server/` — Hono + better-sqlite3 backend (Node 20 ESM)
- `packages/web/` — Vite + React + TypeScript SPA
- `packages/shared/` — Zod schemas shared between server and web
- `prompt-templates/` — 5 AI prompt templates (learning skill, fitness program, reading list, side project, life goal)

## Documentation

- [Design spec](docs/superpowers/specs/2026-04-29-my-learning-tracker-design.md)
- [Implementation plan](docs/superpowers/plans/2026-04-29-my-learning-tracker.md)
- [Operations runbook](docs/operations.md)

## Tech

Hono · better-sqlite3 · Vite · React 18 · TypeScript · Tailwind · shadcn/ui · TanStack Query · React Hook Form · Zod · pino · Vitest · Playwright. Monorepo via pnpm workspaces.

## License

Personal project, all rights reserved by the author.
