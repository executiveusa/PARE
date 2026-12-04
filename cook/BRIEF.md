# Cook Brief — PARÉ (El Estudio de Diseño Mexicano)

## Target
Wrap latest upstream Open Design (`0.27.4`, `de4359c6ee`) with an unmistakable, Spanish-first (`es-MX`) PARÉ public homepage and signature kinetic crossword intro, connecting seamlessly to the unmodified upstream Studio.

## Classification (Taste)
- **page-type:** `software`
- **site-kind:** `software`
- **audience:** Professional Mexican designers, creative studios, freelancers, art directors, and design students.
- **primary-action:** `Abrir estudio` (`/projects`)

## References
- **R01 (Desktop 1440):** `cook/refs/open-design-1440.png` (captured live from `https://open-design.ai/`)
- **R02 (Tablet 1024):** `cook/refs/open-design-1024.png`
- **R03 (Tablet 768):** `cook/refs/open-design-768.png`
- **R04 (Mobile 390):** `cook/refs/open-design-390.png`
- **M01 (Crossword baseline):** `origin/governor/pare-landing-run-01-20260922:apps/web/public/pare-preview/index.html` (upgraded from static scramble + scroll-only to full autonomous 5.6s kinetic field)

## Selected Visual Territory (SYNTHIA 3-Territory Lock)
Evaluated 3 territories:
1. **Taller Editorial (SELECTED):** Warm cotton paper `#F4F1EA`, stone surface `#EAE5DB`, obsidian `#141413` (never `#000000`), graphite `#5C5852`, single desaturated terracotta accent `#B84A27`. Seamless transition into light-mode Open Design Studio.
2. *Instrumento Suizo (Rejected):* Too close to generic European dev tools; lacks Mexican editorial warmth.
3. *Noche de Estudio (Rejected):* Dark-only homepage clashes with Open Design's light-only Studio (`data-theme="light"`).

## Selected Typography (3 Pairings Evaluated)
- **Display:** `Bricolage Grotesque` (distinctive grotesque character, sharp Spanish acute accents `PARÉ`, `diseño`, `perfección`)
- **Body:** `Albert Sans` (already bundled locally in `apps/web/public/fonts/`)
- **Mono (Crossword & technical specs only):** `JiduMonoPro` (bundled locally) + `IBM Plex Mono` fallback

## Non-Negotiable Craft Laws
- **Kinetic Crossword Intro:** 28–48 tiles desktop (legible mobile grid), seeded deterministic 5.6s timeline (`0.00–0.55` Initial Field → `0.55–2.10` Disruption → `2.10–3.65` Active Search with Spanish words `IDEA`, `ARTE`, `FORMA`, `DISEÑO`, `CREAR` → `3.65–4.80` Reduction → `4.80–5.60` Final Alignment `P A R É` → `5.60–6.00` Brand Hold → `5.85–6.35` Copy Reveal). Skip button immediately available; `prefers-reduced-motion` resolves immediately; JS-disabled renders complete static PARÉ hero + Studio link.
- **Zero Hard Edges:** `rounded-full` sculptural stadium ovals for CTAs, `rounded-3xl` showcase frames, `rounded-2xl` selector plates, `rounded-full` circular icon medallions, `rounded-xl` physical crossword tiles.
- **Steve Krug 10-Second Clarity:** 4 concise nav links + 1 dominant `Abrir estudio` CTA.
- **Art of Reduction:** Zero `01/02/03` decorative numbers, zero AI buzzwords, zero fake testimonials, zero duplicate sections.
- **Custom Scroll Transitions:** Tonal surface shifts (paper → stone → obsidian → paper) + `motion/react` `whileInView` eased `[0.22, 1, 0.36, 1]` respecting `prefers-reduced-motion`.

## Quality Bar
- Weighted rubric score: **>= 9.0 / 10**, no single dimension **< 8.5**.
- Zero console errors, `0px` horizontal overflow across `1440`, `1024`, `768`, `390`, `320`.
- All applicable EVAL 01–26 verified with durable evidence.
