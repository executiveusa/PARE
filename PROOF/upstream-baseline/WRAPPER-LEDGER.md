# PARÉ Downstream Wrapper Ledger

Base Upstream: `nexu-io/open-design` v`0.27.4` (`de4359c6ee6b4f36f9585b7d6c146e26ccb7f2bf`)  
Wrapper Branch: `pare/upstream-wrapper-20261203`

Every downstream modification is isolated, documented, and reversible. Zero upstream Studio business logic (`apps/web/src/App.tsx`, `apps/web/src/components/EntryShell.tsx`, `apps/web/src/router.ts`, `apps/daemon/*`) was rewritten.

| File | Scope | Reason |
|---|---|---|
| `apps/web/src/pare/*` | New isolated directory | PARÉ brand tokens (`brand.ts`), isolated Taller Editorial CSS (`pare.css`), 5.6s deterministic kinetic crossword intro (`PareCrosswordIntro.tsx`), Spanish-first homepage (`PareHomepage.tsx`), route gate (`PareLandingGate.tsx`), and JS-disabled fallback (`PareNoScriptFallback.tsx`). |
| `apps/web/app/layout.tsx` | Thin metadata + font link | Sets `lang="es-MX"`, `data-type="software"`, `page-type`/`site-kind` metas, PARÉ title/description/themeColor, and `Bricolage Grotesque` display font. |
| `apps/web/app/[[...slug]]/page.tsx` | 2-line addition | Mounts `<PareNoScriptFallback />` for EVAL 07 (JS disabled). |
| `apps/web/app/[[...slug]]/client-app.tsx` | 3-line wrapper | Wraps `<App />` in `<PareLandingGate>` so `/` serves PARÉ Homepage and `/projects`+ serves unmodified Open Design Studio. |
| `apps/web/src/i18n/index.tsx` | 3-line default | Defaults first-time visitors (no manual preference stored) to Spanish (`es-ES`), preserving English switch and `localStorage` persistence. |
| `netlify.toml` | New root config | Restores canonical Netlify `apps/web` static export build and `/api`, `/artifacts`, `/frames` proxy routes to `https://api.thepaulieffect.com/pare/...`. |
| `scripts/pare-upstream-sync.mjs` | New helper script | Repeatable upstream sync procedure (EVAL 25): fetch upstream, compare revisions, create isolated update branch, verify wrapper ledger. |
| `ICMR.yaml`, `cook/*`, `PROOF/*` | Governance & proof artifacts | Durable ICM state, Cook brief/rounds ledger, installation manifest, and evaluation evidence. |
