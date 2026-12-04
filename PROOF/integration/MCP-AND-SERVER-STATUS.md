# PARÉ — Integrations & Server Verification Matrix

Verified: `2026-12-03`  
Base Upstream: `nexu-io/open-design` v`0.27.4` (`de4359c6ee`)

## 1. Existing Server Model Verification

| Route / Endpoint | Observed Status | Notes |
|---|---|---|
| `https://api.thepaulieffect.com/pare/api/` | `502 Bad Gateway` | Upstream reverse proxy reached; backend daemon container on owner VPS is currently down or stopped. No credentials printed; no new model installed or purchased. |
| `https://api.thepaulieffect.com/pare/api/projects` | `502 Bad Gateway` | Same backend daemon upstream. |
| `https://api.thepaulieffect.com/pare/artifacts/` | `502 Bad Gateway` | Same backend daemon upstream. |
| `https://api.thepaulieffect.com/pare/frames/` | `502 Bad Gateway` | Same backend daemon upstream. |
| `https://pauli-para.netlify.app/` | `401 Unauthorized` | Canonical Netlify site `pauli-para` (`0ced1721-795b-4c9c-8499-91a9e4db1091`) is access-protected. |

**Status for EVAL 16 / EVAL 17 (Live Connected Server Model & Revision):** `BLOCKED` by live backend returning `502 Bad Gateway` and SSH `pauli-vps` publickey rejection (`Permission denied`). Zero production server mutations attempted without explicit L3 approval.

## 2. Claude, Codex & ChatGPT MCP Integration Matrix

| Client | Upstream Support | Dry-Run Verified (`--print`) | Current Status |
|---|---|---|---|
| **Claude Code (`claude`)** | Supported (`od mcp install claude`) | PASS — `claude mcp add --scope user open-design -- od mcp --daemon-url http://127.0.0.1:7456` | Supported by upstream, dry-run verified, zero user config overwritten. |
| **Claude Desktop (`claude-desktop`)** | Supported (`od mcp install claude-desktop`) | PASS — would merge into `C:\Users\execu\AppData\Roaming\Claude\claude_desktop_config.json` | Supported by upstream, dry-run verified, zero user config overwritten. |
| **Codex CLI (`codex`)** | Supported (`od mcp install codex`) | PASS — `codex mcp add open-design -- od mcp --daemon-url http://127.0.0.1:7456` | Supported by upstream, dry-run verified, zero user config overwritten. |
| **ChatGPT (Remote MCP over HTTPS)** | Upstream daemon exposes local stdio MCP (`od mcp`) + local OAuth/token routes (`apps/daemon/src/mcp-routes.ts`), NOT a public HTTPS ChatGPT App endpoint out of the box. | Audited `apps/daemon/src/mcp-routes.ts` & `mcp-oauth.ts` | Requires thin HTTPS MCP gateway behind owner's `api.thepaulieffect.com` TLS proxy with OAuth/bearer auth + external OpenAI Apps SDK registration. Explicitly reported as **pending remote gateway & external app registration** (not falsely claimed as live). |
