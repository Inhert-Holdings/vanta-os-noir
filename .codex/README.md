# .codex helper scripts

Quick-launch PowerShell helpers for Vanta OS (run from repo root):

- `.\.codex\scripts\dev.ps1` – start full stack (`pnpm dev`).
- `.\.codex\scripts\dev-server.ps1` – API only.
- `.\.codex\scripts\dev-pos.ps1` – POS only (port 3000).
- `.\.codex\scripts\dev-kds.ps1` – KDS only (port 3001).
- `.\.codex\scripts\dev-admin.ps1` – Admin only (port 3002).
- `.\.codex\scripts\reset-db.ps1` – reset + seed SQLite.
- `.\.codex\scripts\build-all.ps1` – turborepo build.

All scripts cd up one level internally, so you can run them from anywhere inside the repo.
