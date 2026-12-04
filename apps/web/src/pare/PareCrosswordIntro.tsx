'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, FastForward } from 'lucide-react';
import { PARE_COPY, type PareLocale } from './brand';

// ============================================================================
// PARÉ — KINETIC CROSSWORD INTRO ("THE REDUCTION INSTRUMENT")
// Exact deterministic timeline:
//   0.00–0.55s : INITIAL FIELD (structured 36-tile desktop / 20-tile mobile grid)
//   0.55–2.10s : DISRUPTION (physical X/Y swaps, 3D rotateX/Y/Z, glyph changes)
//   2.10–3.65s : ACTIVE SEARCH (peak motion, brief Spanish words IDEA/ARTE/FORMA/DISEÑO/CREAR)
//   3.65–4.80s : REDUCTION (non-focal tiles drift away & dissolve; focal tiles detach)
//   4.80–5.60s : FINAL ALIGNMENT (P, A, R, É converge with staggered optical lock)
//   5.60–6.00s : BRAND HOLD (still, authoritative PARÉ lock)
//   5.85–6.35s : COPY REVEAL (headline, support, CTA enter cleanly)
// ============================================================================

const LOCK_TIME_S = 5.6;
const COPY_REVEAL_S = 5.85;
const COMPLETE_TIME_S = 6.35;

const SPANISH_ALPHABET = 'ABCDEÉFGHIÍJKLMNÑOÓPQRSTUÚVWXYZ';

const INTERMEDIATE_WORDS = ['IDEA', 'ARTE', 'FORMA', 'DISEÑO', 'CREAR'] as const;

interface TileSpec {
  id: number;
  startCol: number;
  startRow: number;
  swapCol: number;
  swapRow: number;
  searchCol: number;
  searchRow: number;
  initialGlyph: string;
  focalIndex: number; // -1 for non-focal, 0..3 for P, A, R, É
  finalGlyph: string;
  phaseOffset: number;
  rotAxis: 'x' | 'y' | 'z';
  rotSign: number;
  driftAngle: number;
  driftDist: number;
  wordSlot?: { wordIdx: number; char: string; col: number; row: number };
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildFieldSpecs(isMobile: boolean): { cols: number; rows: number; tiles: TileSpec[] } {
  const cols = isMobile ? 5 : 9;
  const rows = 4;
  const count = cols * rows; // 36 desktop, 20 mobile
  const rng = mulberry32(isMobile ? 20261203 : 19430406);

  // Focal tiles start dispersed across the grid so they visibly travel to converge.
  const focalStartIndices = isMobile ? [1, 8, 12, 18] : [2, 15, 20, 33];
  const focalChars = ['P', 'A', 'R', 'É'];

  // Deterministic permutation for disruption swaps
  const swapTargets = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = swapTargets[i]!;
    swapTargets[i] = swapTargets[j]!;
    swapTargets[j] = tmp;
  }

  // Deterministic permutation for active-search coordinates
  const searchTargets = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = searchTargets[i]!;
    searchTargets[i] = searchTargets[j]!;
    searchTargets[j] = tmp;
  }

  const initialSeedWord = isMobile
    ? 'FORMACREARIDEADISEÑO'
    : 'COMPOSICIONESTUDIODISEÑOARTEFORMALUZ';

  const tiles: TileSpec[] = [];
  for (let i = 0; i < count; i++) {
    const startCol = i % cols;
    const startRow = Math.floor(i / cols);
    const swapIdx = swapTargets[i] ?? i;
    const searchIdx = searchTargets[i] ?? i;
    const focalIndex = focalStartIndices.indexOf(i);
    const axes: Array<'x' | 'y' | 'z'> = ['x', 'y', 'z'];

    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const dx = startCol - cx;
    const dy = startRow - cy;
    const baseAngle = Math.atan2(dy || (rng() - 0.5), dx || (rng() - 0.5));
    const seedChar = initialSeedWord.charAt(i % initialSeedWord.length) || 'P';

    tiles.push({
      id: i,
      startCol,
      startRow,
      swapCol: swapIdx % cols,
      swapRow: Math.floor(swapIdx / cols),
      searchCol: searchIdx % cols,
      searchRow: Math.floor(searchIdx / cols),
      initialGlyph: seedChar,
      focalIndex,
      finalGlyph: focalIndex >= 0 ? (focalChars[focalIndex] ?? 'P') : seedChar,
      phaseOffset: rng() * 0.35,
      rotAxis: axes[i % 3] ?? 'x',
      rotSign: i % 2 === 0 ? 1 : -1,
      driftAngle: baseAngle + (rng() - 0.5) * 0.45,
      driftDist: 1.35 + rng() * 1.15,
    });
  }

  // Assign a subset of non-focal tiles to briefly form Spanish words during Active Search (2.10–3.65s)
  const nonFocal = tiles.filter((t) => t.focalIndex < 0);
  const wordsToPlace = isMobile ? ['IDEA', 'ARTE', 'CREAR'] : INTERMEDIATE_WORDS;
  let cursor = 0;
  wordsToPlace.forEach((word, wIdx) => {
    const targetRow = (wIdx % 2 === 0 ? 1 : 2);
    const startC = Math.max(0, Math.floor((cols - word.length) / 2));
    for (let c = 0; c < word.length; c++) {
      const tile = nonFocal[cursor % nonFocal.length];
      if (tile && !tile.wordSlot) {
        tile.wordSlot = {
          wordIdx: wIdx,
          char: word.charAt(c) || 'A',
          col: startC + c,
          row: targetRow,
        };
      }
      cursor++;
    }
  });

  return { cols, rows, tiles };
}

interface PareCrosswordIntroProps {
  locale: PareLocale;
  studioHref?: string;
}

declare global {
  interface Window {
    __PARE_INTRO_SEEK__?: (seconds: number) => void;
    __PARE_INTRO_STATE__?: () => {
      elapsed: number;
      resolved: boolean;
      copyVisible: boolean;
      tileCount: number;
    };
  }
}

export function PareCrosswordIntro({ locale, studioHref = '/projects' }: PareCrosswordIntroProps) {
  const copy = locale === 'en' ? PARE_COPY.en.hero : PARE_COPY.es.hero;
  const [isMobile, setIsMobile] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const elapsedRef = useRef(0);
  const manualSeekRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const hiddenRef = useRef(false);
  const resolvedStateRef = useRef(false);
  const copyVisibleRef = useRef(false);

  const [isResolved, setIsResolved] = useState(false);
  const [isCopyVisible, setIsCopyVisible] = useState(false);

  const field = useMemo(() => buildFieldSpecs(isMobile), [isMobile]);

  // Detect mobile viewport & prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqMobile = window.matchMedia('(max-width: 639px)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsMobile(mqMobile.matches);
      if (mqReduce.matches) {
        setReducedMotion(true);
        elapsedRef.current = COMPLETE_TIME_S;
        setElapsed(COMPLETE_TIME_S);
        resolvedStateRef.current = true;
        copyVisibleRef.current = true;
        setIsResolved(true);
        setIsCopyVisible(true);
      } else {
        setReducedMotion(false);
      }
    };
    sync();
    mqMobile.addEventListener('change', sync);
    mqReduce.addEventListener('change', sync);
    return () => {
      mqMobile.removeEventListener('change', sync);
      mqReduce.removeEventListener('change', sync);
    };
  }, []);

  const renderAtTime = useCallback(
    (t: number) => {
      const shell = shellRef.current;
      if (!shell) return;
      const boxW = shell.clientWidth || (isMobile ? 340 : 800);
      const boxH = shell.clientHeight || (isMobile ? 272 : 356);
      const { cols, rows, tiles } = field;

      const cellGap = isMobile ? 8 : 10;
      const cellW = (boxW - cellGap * (cols - 1)) / cols;
      const cellH = (boxH - cellGap * (rows - 1)) / rows;
      const tileSize = Math.min(cellW, cellH);
      const gridOffsetX = (boxW - (tileSize * cols + cellGap * (cols - 1))) / 2;
      const gridOffsetY = (boxH - (tileSize * rows + cellGap * (rows - 1))) / 2;

      // Final PARÉ lock geometry: 4 centered tiles with generous optical spacing
      const finalScale = isMobile ? 1.24 : 1.48;
      const finalGap = tileSize * finalScale + (isMobile ? 12 : 20);
      const finalCenterY = boxH / 2 - tileSize / 2;
      const finalOriginX = boxW / 2 - (finalGap * 3) / 2 - tileSize / 2;

      // Active intermediate word index during 2.10–3.65s
      const searchWindow = t >= 2.1 && t <= 3.65;
      const activeWordIdx = searchWindow ? Math.floor(((t - 2.1) / 1.55) * (isMobile ? 3 : 5)) : -1;

      for (let i = 0; i < tiles.length; i++) {
        const el = tileRefs.current[i];
        const spec = tiles[i];
        if (!el || !spec) continue;

        const startX = gridOffsetX + spec.startCol * (tileSize + cellGap);
        const startY = gridOffsetY + spec.startRow * (tileSize + cellGap);
        const swapX = gridOffsetX + spec.swapCol * (tileSize + cellGap);
        const swapY = gridOffsetY + spec.swapRow * (tileSize + cellGap);
        const searchX = gridOffsetX + spec.searchCol * (tileSize + cellGap);
        const searchY = gridOffsetY + spec.searchRow * (tileSize + cellGap);

        let x = startX;
        let y = startY;
        let z = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let scale = 1;
        let opacity = 1;
        let glyph = spec.initialGlyph;
        let wordHighlighted = false;

        if (t < 0.55) {
          // 0.00–0.55s: INITIAL FIELD — deliberate staggered entrance (immediately visible at t=0)
          const local = easeOutCubic((t - spec.phaseOffset * 0.35) / 0.36);
          scale = lerp(0.94, 1, local);
          opacity = lerp(0.86, 1, local);
          y = startY + lerp(6, 0, local);
        } else if (t < 2.1) {
          // 0.55–2.10s: DISRUPTION — physical grid swaps, independent X/Y/Z rotation, glyph cycling
          const local = easeInOutCubic((t - 0.55 - spec.phaseOffset * 0.5) / 1.15);
          const arc = Math.sin(local * Math.PI);
          x = lerp(startX, swapX, local);
          y = lerp(startY, swapY, local) - arc * (isMobile ? 12 : 18) * spec.rotSign;
          z = arc * 26;
          if (spec.rotAxis === 'x') rx = arc * 165 * spec.rotSign;
          else if (spec.rotAxis === 'y') ry = arc * 165 * spec.rotSign;
          else rz = arc * 18 * spec.rotSign;
          const step = Math.floor((t - 0.55) * 6.5 + spec.id * 3);
          glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'P';
        } else if (t < 3.65) {
          // 2.10–3.65s: ACTIVE SEARCH — peak motion, Spanish creative words surface briefly
          const local = easeInOutCubic((t - 2.1) / 1.55);
          const wave = Math.sin((t * 4.2 + spec.id * 0.7));
          if (spec.wordSlot && spec.wordSlot.wordIdx === activeWordIdx) {
            const wx = gridOffsetX + spec.wordSlot.col * (tileSize + cellGap);
            const wy = gridOffsetY + spec.wordSlot.row * (tileSize + cellGap);
            x = lerp(swapX, wx, easeOutCubic((t - 2.1) * 2.5));
            y = lerp(swapY, wy, easeOutCubic((t - 2.1) * 2.5));
            z = 18;
            glyph = spec.wordSlot.char;
            wordHighlighted = true;
          } else {
            x = lerp(swapX, searchX, local) + Math.cos(t * 3.1 + spec.id) * 8;
            y = lerp(swapY, searchY, local) + wave * 9;
            z = wave * 20;
            if (spec.rotAxis === 'x') rx = wave * 42 * spec.rotSign;
            else if (spec.rotAxis === 'y') ry = wave * 42 * spec.rotSign;
            else rz = wave * 12 * spec.rotSign;
            const step = Math.floor(t * 9 + spec.id * 5);
            glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'A';
          }
        } else if (t < 4.8) {
          // 3.65–4.80s: REDUCTION — non-focal tiles drift away and dissolve; focal tiles detach toward center
          const redP = easeInOutCubic((t - 3.65) / 1.15);
          if (spec.focalIndex < 0) {
            const local = easeInOutCubic((t - 3.65 - spec.phaseOffset * 0.35) / 0.88);
            const dist = spec.driftDist * (isMobile ? 54 : 92) * local;
            x = searchX + Math.cos(spec.driftAngle) * dist;
            y = searchY + Math.sin(spec.driftAngle) * dist;
            z = -36 * local;
            rz = local * 14 * spec.rotSign;
            scale = lerp(1, 0.7, local);
            opacity = clamp01(1 - local * 1.18);
            const step = Math.floor(t * 4 + spec.id);
            glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'R';
          } else {
            const targetX = finalOriginX + spec.focalIndex * finalGap;
            const approach = easeInOutCubic(redP * 0.68);
            x = lerp(searchX, targetX, approach);
            y = lerp(searchY, finalCenterY, approach) - Math.sin(redP * Math.PI) * 14;
            z = lerp(12, 30, redP);
            ry = (1 - redP) * 90 * spec.rotSign;
            scale = lerp(1, finalScale * 0.92, redP);
            // Keep focal glyphs cycling until final alignment lock begins after 4.90s
            glyph = SPANISH_ALPHABET.charAt((Math.floor(t * 7) + spec.id) % SPANISH_ALPHABET.length) || 'A';
          }
        } else {
          // 4.80–5.60s: FINAL ALIGNMENT -> 5.60s+: BRAND HOLD
          if (spec.focalIndex < 0) {
            opacity = 0;
            scale = 0.65;
            x = searchX;
            y = searchY;
          } else {
            const staggerStart = 4.8 + spec.focalIndex * 0.14; // 4.80, 4.94, 5.08, 5.22 -> locked by 5.60
            const lockP = easeOutCubic((t - staggerStart) / 0.38);
            const targetX = finalOriginX + spec.focalIndex * finalGap;
            const preX = lerp(searchX, targetX, 0.68);
            const preY = lerp(searchY, finalCenterY, 0.68);
            x = lerp(preX, targetX, lockP);
            y = lerp(preY, finalCenterY, lockP);
            z = lerp(30, 0, lockP);
            ry = lerp(24 * spec.rotSign, 0, lockP);
            rx = 0;
            rz = 0;
            scale = lerp(finalScale * 0.92, finalScale, lockP);
            opacity = 1;
            glyph = lockP > 0.35 ? spec.finalGlyph : (SPANISH_ALPHABET.charAt((Math.floor(t * 7) + spec.id) % SPANISH_ALPHABET.length) || 'A');
          }
        }

        el.style.width = `${tileSize.toFixed(1)}px`;
        el.style.height = `${tileSize.toFixed(1)}px`;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        if (el.textContent !== glyph) {
          el.textContent = glyph;
        }
        el.dataset.wordActive = wordHighlighted ? 'true' : 'false';
        el.dataset.accent = spec.focalIndex === 3 && t >= 5.35 ? 'true' : 'false';
      }
    },
    [field, isMobile],
  );

  // Animation loop + deterministic seek hook + resize/visibility handling
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncFlags = (t: number) => {
      const nextResolved = t >= LOCK_TIME_S;
      const nextCopy = t >= COPY_REVEAL_S;
      if (nextResolved !== resolvedStateRef.current) {
        resolvedStateRef.current = nextResolved;
        setIsResolved(nextResolved);
      }
      if (nextCopy !== copyVisibleRef.current) {
        copyVisibleRef.current = nextCopy;
        setIsCopyVisible(nextCopy);
      }
    };

    window.__PARE_INTRO_SEEK__ = (seconds: number) => {
      manualSeekRef.current = true;
      const clamped = Math.max(0, Math.min(COMPLETE_TIME_S, seconds));
      elapsedRef.current = clamped;
      setElapsed(clamped);
      syncFlags(clamped);
      renderAtTime(clamped);
    };

    window.__PARE_INTRO_STATE__ = () => ({
      elapsed: elapsedRef.current,
      resolved: resolvedStateRef.current,
      copyVisible: copyVisibleRef.current,
      tileCount: field.tiles.length,
    });

    const onVisibility = () => {
      hiddenRef.current = document.hidden;
      if (!document.hidden) {
        lastTsRef.current = null;
        renderAtTime(elapsedRef.current);
      }
    };
    const onResize = () => renderAtTime(elapsedRef.current);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });

    renderAtTime(elapsedRef.current);

    if (reducedMotion) {
      syncFlags(COMPLETE_TIME_S);
      renderAtTime(COMPLETE_TIME_S);
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onResize);
      };
    }

    const tick = (ts: number) => {
      if (!manualSeekRef.current && !hiddenRef.current) {
        if (lastTsRef.current !== null) {
          const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
          elapsedRef.current = Math.min(COMPLETE_TIME_S, elapsedRef.current + dt);
        }
        lastTsRef.current = ts;
        syncFlags(elapsedRef.current);
        renderAtTime(elapsedRef.current);
      }
      if (elapsedRef.current < COMPLETE_TIME_S && !manualSeekRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (elapsedRef.current < COMPLETE_TIME_S && !manualSeekRef.current) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [field, reducedMotion, renderAtTime]);

  const handleSkip = useCallback(() => {
    manualSeekRef.current = true;
    elapsedRef.current = COMPLETE_TIME_S;
    setElapsed(COMPLETE_TIME_S);
    resolvedStateRef.current = true;
    copyVisibleRef.current = true;
    setIsResolved(true);
    setIsCopyVisible(true);
    renderAtTime(COMPLETE_TIME_S);
  }, [renderAtTime]);

  const handleReplay = useCallback(() => {
    manualSeekRef.current = false;
    elapsedRef.current = 0;
    lastTsRef.current = null;
    setElapsed(0);
    resolvedStateRef.current = false;
    copyVisibleRef.current = false;
    setIsResolved(false);
    setIsCopyVisible(false);
    renderAtTime(0);

    const tick = (ts: number) => {
      if (!manualSeekRef.current && !hiddenRef.current) {
        if (lastTsRef.current !== null) {
          const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
          elapsedRef.current = Math.min(COMPLETE_TIME_S, elapsedRef.current + dt);
        }
        lastTsRef.current = ts;
        const nextResolved = elapsedRef.current >= LOCK_TIME_S;
        const nextCopy = elapsedRef.current >= COPY_REVEAL_S;
        if (nextResolved !== resolvedStateRef.current) {
          resolvedStateRef.current = nextResolved;
          setIsResolved(nextResolved);
        }
        if (nextCopy !== copyVisibleRef.current) {
          copyVisibleRef.current = nextCopy;
          setIsCopyVisible(nextCopy);
        }
        renderAtTime(elapsedRef.current);
      }
      if (elapsedRef.current < COMPLETE_TIME_S && !manualSeekRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(tick);
  }, [renderAtTime]);

  return (
    <section
      className="pare-hero"
      aria-label="PARÉ"
      data-intro-resolved={isResolved ? 'true' : 'false'}
      data-elapsed={elapsed.toFixed(2)}
    >
      <div className="pare-wrap pare-hero-stage">
        {/* Accessible brand identity — screen readers announce PARÉ, never dozens of random tiles */}
        <h1 className="sr-only">PARÉ — {copy.headline}</h1>

        {/* Kinetic Crossword Field (aria-hidden decorative typographic mechanism) */}
        <div
          ref={shellRef}
          className="pare-crossword-shell"
          aria-hidden="true"
          data-testid="pare-crossword-field"
        >
          <div className="pare-crossword-grid">
            {field.tiles.map((tile, idx) => (
              <div
                key={tile.id}
                ref={(node) => {
                  tileRefs.current[idx] = node;
                }}
                className="pare-cw-tile"
                data-focal={tile.focalIndex >= 0 ? 'true' : 'false'}
                data-focal-index={tile.focalIndex >= 0 ? tile.focalIndex : undefined}
              >
                {tile.initialGlyph}
              </div>
            ))}
          </div>
        </div>

        {/* Positioned copy & sculptural oval CTAs */}
        <div className="pare-hero-copy" data-visible={isCopyVisible ? 'true' : 'false'}>
          <p className="pare-hero-title">{copy.headline}</p>
          <p className="pare-hero-support">{copy.support}</p>
          <p className="pare-hero-sub">{copy.subDetail}</p>
          <div className="pare-hero-ctas">
            <a href={studioHref} className="pare-btn-primary pare-btn-primary-lg" data-testid="hero-open-studio">
              {copy.primaryCta}
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </a>
            <a href="#estudio" className="pare-btn-secondary pare-btn-secondary-lg">
              {copy.secondaryCta}
            </a>
          </div>
        </div>

        {/* Non-blocking Skip / Replay control */}
        <div className="pare-crossword-controls">
          {!isResolved ? (
            <button
              type="button"
              onClick={handleSkip}
              className="pare-intro-pill"
              data-testid="pare-skip-intro"
            >
              <FastForward size={14} strokeWidth={2} aria-hidden="true" />
              {copy.skipIntro}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              className="pare-intro-pill"
              data-testid="pare-replay-intro"
            >
              <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
              {copy.replayIntro}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
