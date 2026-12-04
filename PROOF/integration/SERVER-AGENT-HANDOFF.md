# SERVER AGENT HANDOFF — PARÉ (Open Design 0.27.4 Wrapper Completion)

**Date:** `2026-12-04`  
**From:** Frontend / Wrapper Execution Agent (Windows workstation `c:\Users\execu\PARE`)  
**To:** Server Operations & Integration Agent (VPS / Coolify / Netlify access)  
**Target Repo:** `https://github.com/executiveusa/PARE.git`  
**Working Branch:** `pare/upstream-wrapper-20261203`  
**Upstream Base:** `nexu-io/open-design` v`0.27.4` (`de4359c6ee6b4f36f9585b7d6c146e26ccb7f2bf`)  
**Rollback Commit:** `de4359c6ee6b4f36f9585b7d6c146e26ccb7f2bf`

---

## 1. What Is Already Built & Verified Locally (Do Not Redo)

- Thin PARÉ wrapper isolated in `apps/web/src/pare/` (`brand.ts`, `pare.css`, `PareCrosswordIntro.tsx`, `PareHomepage.tsx`, `PareLandingGate.tsx`, `PareNoScriptFallback.tsx`).
- Upstream Studio (`apps/web/src/App.tsx`, `EntryShell.tsx`, `router.ts`, `apps/daemon/*`) left unmodified.
- Spanish-first default (`es-MX` / `es-ES`) with persisted `EN` toggle in `apps/web/src/i18n/index.tsx`.
- Canonical `netlify.toml` restored (`base = "apps/web"`, `publish = "out"`, proxying `/api/*`, `/artifacts/*`, `/frames/*` to `https://api.thepaulieffect.com/pare/...`).
- **Passing checks:**
  - `pnpm --filter @open-design/web run build` (`next build && tsc -b --noEmit`) — PASS (0 errors)
  - `pnpm guard` — PASS
  - `pnpm --filter @open-design/web exec vitest run tests/pare-wrapper.test.tsx` — PASS (6/6)
  - Taste `copy-lint.mjs` — `0 FAIL, 0 WARN`
  - Playwright Gauntlet (`pnpm exec tsx scripts/pare-cook-gauntlet.ts`) — PASS (`EVAL 03–07, 09–12, 14`, `0` console errors, `0px` overflow at `1440/1024/768/390/320`, 8-frame contact sheet `PROOF/motion/contact-sheet.jpg` + `PROOF/motion/pare-intro.mp4`)
  - Round 4 Zero-Context Blind Critic — `PASS_WITH_WARNINGS` (**8.86 / 10**; 8 of 9 dimensions scored `9.0–9.6/10`).

---

## 2. Your 5 Server-Side Tasks to Complete the Mission

### Task 1 — Diagnose & Restore `https://api.thepaulieffect.com/pare/*` (`502 Bad Gateway`)
- Current observed status: `/pare/api/`, `/pare/api/projects`, `/pare/artifacts/`, `/pare/frames/` all return `502 Bad Gateway`.
- Inspect the reverse proxy (Nginx/Caddy/Traefik/Coolify) and Docker/systemd service on the host VPS (`srv1989080` / `srv1099662`).
- **Hard constraints:**
  - Preserve the owner's existing connected model and credentials. Do NOT install or purchase another model.
  - Never print, log, or commit API keys, tokens, or SSH keys.
  - Back up existing SQLite/workspace data before upgrading the daemon to Open Design `0.27.4` if a version bump is required; never run irreversible production migrations.
- **Done when:** `https://api.thepaulieffect.com/pare/api/health` and `/pare/api/projects` return HTTP `200` with valid JSON and the owner's existing model provider is active.

### Task 2 — Execute Live Studio & Model Evaluations (`EVAL 15, 16, 17, 18, 21`)
- Using the live upgraded Open Design `0.27.4` Studio connected to the owner's existing server model:
  1. **EVAL 15/16 (Live Creation):** Create a real test project via the connected model; record non-secret provider name, run ID, and resulting artifact path in `PROOF/integration/LIVE-MODEL-PROOF.md`.
  2. **EVAL 17 (Live Revision):** Ask the connected model to revise that same test artifact and verify the same project updates in place.
  3. **EVAL 18 (Export):** Verify supported export/download works cleanly.
  4. **EVAL 21 (Security):** Confirm authentication is enforced, no secrets appear in client bundles or logs, and cross-project/cross-workspace access is blocked.

### Task 3 — Replace `#estudio` Placeholder With Real Live Studio Screenshot (Push Critic >= 9.2/10)
- Capture a real `1440×900` screenshot of the live Spanish-first PARÉ Studio (`/projects` with an active project open) and save it to `apps/web/public/pare-studio-live.webp` (or `.png`).
- Update the `#estudio` showcase image in `apps/web/src/pare/PareHomepage.tsx` from `/community-templates/dashboard.webp` to `/pare-studio-live.webp`.
- Rebuild (`pnpm --filter @open-design/web run build`), re-run `pnpm exec tsx scripts/pare-cook-gauntlet.ts`, and run a fresh zero-context Blind Critic to confirm >= `9.0/10` across all dimensions.

### Task 4 — Verify Claude MCP & Configure Remote ChatGPT MCP Gateway (`EVAL 19, 20`)
- **Claude (`EVAL 19`):** Verify `od mcp` tool discovery and one permitted read operation against the live daemon without overwriting user-owned MCP configs.
- **ChatGPT (`EVAL 20`):** Upstream exposes local stdio MCP (`od mcp`) + OAuth helpers (`apps/daemon/src/mcp-routes.ts`), not a public HTTPS ChatGPT App endpoint. If authorized by the owner, place a thin authenticated HTTPS MCP gateway behind `api.thepaulieffect.com` with rate limits and bounded least-privilege tools (list projects, inspect project, create project). Report external OpenAI Apps SDK registration separately as pending/submitted — never claim it is publicly published until confirmed.

### Task 5 — Deploy & Verify Canonical Netlify Preview (`EVAL 26`)
- Commit all reviewed changes on `pare/upstream-wrapper-20261203` (do NOT merge into `main` without explicit owner approval) and push to `origin`.
- Trigger/verify the deploy preview on canonical Netlify site **`pauli-para`** (Site ID: `0ced1721-795b-4c9c-8499-91a9e4db1091`).
- Open the exact deployed preview URL in a real browser and verify:
  1. Exact commit SHA matches `HEAD`.
  2. 5.6s kinetic crossword intro runs and locks to `PARÉ`.
  3. Page defaults to Spanish (`es-MX`), English toggle persists.
  4. `Abrir estudio` opens `/projects` and connects live to `https://api.thepaulieffect.com/pare/api/` with zero `502` or console errors.
- Record the verified preview URL, commit SHA, and updated eval matrix in `PROOF/release/PREVIEW-PROOF.md`.

---

## 3. Rollback & Safety Boundaries

- **Rollback branch/code:** `git reset --hard de4359c6ee6b4f36f9585b7d6c146e26ccb7f2bf`
- **Rollback server:** Restore pre-upgrade daemon container image & workspace backup snapshot if any `0.27.4` daemon compatibility issue occurs.
- **Hard stops (require explicit owner approval):** merging to `main`, deleting production data, installing/purchasing new LLM providers, or modifying DNS/firewall rules.
