# Live model proof (server run, 2026-12-04, America/Mexico_City)

Host: srv1099662. Daemon: Open Design 0.27.4 from branch SHA 7e86acc, `pare-daemon.service`, bound to 127.0.0.1:7456, behind Caddy bearer-token gate on api.thepaulieffect.com/pare/*.
Model path: daemon -> `opencode` agent -> server's own router (`cosmos-llm-router`, OpenAI-compatible) -> OpenRouter deepseek flash chain. No new key, no new purchase. Measured spend for all runs below: under $0.05 on the existing OpenRouter key.
Test project: `54be33d6-e9db-485a-b029-461d03f4e371` ("PARE live eval 15-16 20261204"). Data dir is a copy (`/data/pare-od-0274`); `/data/pare` untouched.

| Eval | Result | Evidence |
|---|---|---|
| 15/16 Live creation | PASS | Run `2a5bf494-89a6-4d97-953f-5ecc46ad6652`, agent opencode, status succeeded, 1 artifact: `index.html` (Spanish one-screen page, "Cafe Demo"). |
| 17 Live revision | PASS | Run `0a2f1324-2be4-4450-a4c9-6ef418cd0d41` on the same project. Same `index.html` changed in place (md5 b7445bb7... -> fe3dbf18...), button now green, text "Reservar mesa", no second file created. |
| 18 Export | PASS | `GET /api/projects/<id>/archive` returned a 6359-byte zip with `index.html`, `DESIGN-HANDOFF.md`, `DESIGN-MANIFEST.json`. |
| 21 Security | PASS | Public `/pare/api/projects` with no token: 401. Wrong token: 401. Token string found 0 times in daemon logs, 0 in run event logs, 0 in the built web bundle and daemon dist. Unknown project id: 404. Path traversal read of the env file: 400, 0 secret hits. |
| 19 Claude MCP (`od mcp`) | PASS | stdio MCP initialize ok, `tools/list` returned 22 tools, `list_files` on the test project returned `index.html`. No user MCP config was written. |
| 20 ChatGPT MCP gateway | NOT DONE | Needs owner approval for a public endpoint beyond the password check. |

## Two server fixes needed to make the live model work
1. Daemon's opencode adapter sends the prompt on stdin and passes `--dir`; the installed opencode 1.1.36 wants the prompt as an argument and has no `--dir`. Fixed with `/opt/pare-od/opencode-cli-shim` (symlink `/usr/local/bin/opencode-cli`). Rollback: `rm /usr/local/bin/opencode-cli`.
2. The router's streaming mode dropped `tool_calls` (finish_reason tool_calls with no tool call in the stream), so any agent looped without writing files. Patched `/opt/cosmos-llm-router/router.py` to include `tool_calls` in the stream delta. Backup: `router.py.bak-pre-toolcalls-20261204`; rollback = copy it back and `systemctl restart cosmos-llm-router`.

Studio screenshot: `apps/web/public/pare-studio-live.webp` (1440x900, real Studio showing the revised project).
