'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, FastForward } from 'lucide-react';
import { PARE_COPY, type PareLocale } from './brand';

// ============================================================================
// PARÉ — KINETIC CROSSWORD INTRO ("THE REDUCTION INSTRUMENT")
// Extended, fluid deterministic timeline (no grid snap-back, 1:1 sharp final lock):
//   0.00–0.50s : INITIAL FIELD (36 desktop / 20 mobile tactile letter tiles)
//   0.50–2.60s : EXTENDED DISRUPTION (physical X/Y swaps, independent 3D rotateX/Y/Z, glyph cycling)
//   2.60–4.60s : EXTENDED ACTIVE SEARCH (continuous organic drift + brief Spanish words IDEA/ARTE/FORMA/DISEÑO/CREAR)
//   4.60–5.70s : FLUID REDUCTION (continuous outward dissolve from live positions; focal tiles detach & arc)
//   5.70–6.40s : RAZOR-SHARP ALIGNMENT (P, A, R, É converge to native 1:1 scale(1) optical lock)
//   6.40–6.80s : BRAND HOLD (still, authoritative PARÉ lock)
//   6.65–7.15s : COPY REVEAL (headline, support, CTA enter cleanly)
// ============================================================================

const LOCK_TIME_S = 6.4;
const COPY_REVEAL_S = 6.65;
const COMPLETE_TIME_S = 7.15;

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
  orbitFreq: number;
  orbitAmpX: number;
  orbitAmpY: number;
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

  // Dispersed starting slots so P, A, R, É visibly travel across the field
  const focalStartIndices = isMobile ? [1, 8, 12, 18] : [2, 15, 20, 33];
  const focalChars = ['P', 'A', 'R', 'É'];

  const swapTargets = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = swapTargets[i]!;
    swapTargets[i] = swapTargets[j]!;
    swapTargets[j] = tmp;
  }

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
      orbitFreq: 1.8 + rng() * 1.6,
      orbitAmpX: (isMobile ? 10 : 18) * (0.6 + rng() * 0.8),
      orbitAmpY: (isMobile ? 9 : 16) * (0.6 + rng() * 0.8),
      driftAngle: baseAngle + (rng() - 0.5) * 0.45,
      driftDist: 1.4 + rng() * 1.15,
    });
  }

  const nonFocal = tiles.filter((t) => t.focalIndex < 0);
  const wordsToPlace = isMobile ? ['IDEA', 'ARTE', 'CREAR'] : INTERMEDIATE_WORDS;
  let cursor = 0;
  wordsToPlace.forEach((word, wIdx) => {
    const targetRow = wIdx % 2 === 0 ? 1 : 2;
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

      // Focal tiles render at native final pixel size (so final lock is 1:1 scale(1) — zero blur!)
      const finalRatio = isMobile ? 1.24 : 1.48;
      const focalNativeSize = tileSize * finalRatio;
      const focalGridScale = 1 / finalRatio;
      const finalGap = focalNativeSize + (isMobile ? 12 : 20);
      const finalCenterY = boxH / 2 - focalNativeSize / 2;
      const finalOriginX = boxW / 2 - (finalGap * 3) / 2 - focalNativeSize / 2;

      // Active intermediate Spanish word index during Extended Active Search (2.60–4.60s)
      const searchWindow = t >= 2.6 && t < 4.6;
      const activeWordIdx = searchWindow ? Math.floor(((t - 2.6) / 2.0) * (isMobile ? 3 : 5)) : -1;

      for (let i = 0; i < tiles.length; i++) {
        const el = tileRefs.current[i];
        const spec = tiles[i];
        if (!el || !spec) continue;

        const isFocal = spec.focalIndex >= 0;
        const ownSize = isFocal ? focalNativeSize : tileSize;
        const sizeDelta = (tileSize - ownSize) / 2;

        const startX = gridOffsetX + spec.startCol * (tileSize + cellGap) + sizeDelta;
        const startY = gridOffsetY + spec.startRow * (tileSize + cellGap) + sizeDelta;
        const swapX = gridOffsetX + spec.swapCol * (tileSize + cellGap) + sizeDelta;
        const swapY = gridOffsetY + spec.swapRow * (tileSize + cellGap) + sizeDelta;
        const searchX = gridOffsetX + spec.searchCol * (tileSize + cellGap) + sizeDelta;
        const searchY = gridOffsetY + spec.searchRow * (tileSize + cellGap) + sizeDelta;

        // Live organic offset at t = 4.60 so Reduction departs smoothly with ZERO grid snap-back
        const liveOffset = (timeSec: number) => ({
          ox: Math.cos(timeSec * spec.orbitFreq + spec.id * 0.9) * spec.orbitAmpX,
          oy: Math.sin(timeSec * (spec.orbitFreq * 1.15) + spec.id * 0.7) * spec.orbitAmpY,
          wave: Math.sin(timeSec * 3.4 + spec.id * 0.8),
        });

        let x = startX;
        let y = startY;
        let z = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let scale = isFocal ? focalGridScale : 1;
        let opacity = 1;
        let glyph = spec.initialGlyph;
        let wordHighlighted = false;

        if (t < 0.5) {
          // 0.00–0.50s: INITIAL FIELD
          const local = easeOutCubic((t - spec.phaseOffset * 0.3) / 0.34);
          scale = (isFocal ? focalGridScale : 1) * lerp(0.94, 1, local);
          opacity = lerp(0.88, 1, local);
          y = startY + lerp(6, 0, local);
        } else if (t < 2.6) {
          // 0.50–2.60s: EXTENDED DISRUPTION — continuous swaps, crossing paths, independent 3D rotations
          const local = easeInOutCubic((t - 0.5 - spec.phaseOffset * 0.45) / 1.65);
          const arc = Math.sin(local * Math.PI);
          const drift = liveOffset(t);
          const blend = easeInOutCubic((t - 0.5) / 0.8);
          x = lerp(startX, swapX, local) + drift.ox * 0.55 * blend;
          y = lerp(startY, swapY, local) - arc * (isMobile ? 14 : 22) * spec.rotSign + drift.oy * 0.55 * blend;
          z = arc * 28;
          if (spec.rotAxis === 'x') rx = arc * 165 * spec.rotSign;
          else if (spec.rotAxis === 'y') ry = arc * 165 * spec.rotSign;
          else rz = arc * 22 * spec.rotSign;
          const step = Math.floor((t - 0.5) * 6.2 + spec.id * 3);
          glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'P';
        } else if (t < 4.6) {
          // 2.60–4.60s: EXTENDED ACTIVE SEARCH — fluid continuous motion (never snaps back to rigid grid)
          const local = easeInOutCubic((t - 2.6) / 2.0);
          const drift = liveOffset(t);
          if (spec.wordSlot && spec.wordSlot.wordIdx === activeWordIdx) {
            const wx = gridOffsetX + spec.wordSlot.col * (tileSize + cellGap) + sizeDelta;
            const wy = gridOffsetY + spec.wordSlot.row * (tileSize + cellGap) + sizeDelta;
            const slotLocal = easeOutCubic(((t - 2.6) % (2.0 / (isMobile ? 3 : 5))) * 4.5);
            x = lerp(lerp(swapX, searchX, local) + drift.ox, wx, slotLocal);
            y = lerp(lerp(swapY, searchY, local) + drift.oy, wy, slotLocal);
            z = 18;
            glyph = spec.wordSlot.char;
            wordHighlighted = true;
          } else {
            x = lerp(swapX, searchX, local) + drift.ox;
            y = lerp(swapY, searchY, local) + drift.oy;
            z = drift.wave * 24;
            if (spec.rotAxis === 'x') rx = drift.wave * 48 * spec.rotSign;
            else if (spec.rotAxis === 'y') ry = drift.wave * 48 * spec.rotSign;
            else rz = drift.wave * 16 * spec.rotSign;
            const step = Math.floor(t * 8.5 + spec.id * 5);
            glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'A';
          }
        } else if (t < 5.7) {
          // 4.60–5.70s: FLUID REDUCTION — departs smoothly from live t=4.60 coordinates (zero stutter!)
          const endDrift = liveOffset(4.6);
          const departX = searchX + endDrift.ox;
          const departY = searchY + endDrift.oy;
          const redP = easeInOutCubic((t - 4.6) / 1.1);

          if (!isFocal) {
            const local = easeInOutCubic((t - 4.6 - spec.phaseOffset * 0.28) / 0.9);
            const dist = spec.driftDist * (isMobile ? 58 : 104) * local;
            x = departX + Math.cos(spec.driftAngle) * dist;
            y = departY + Math.sin(spec.driftAngle) * dist;
            z = -38 * local;
            rz = (endDrift.wave * 16 + local * 18) * spec.rotSign;
            scale = lerp(1, 0.68, local);
            opacity = clamp01(1 - local * 1.18);
            const step = Math.floor(t * 4.5 + spec.id);
            glyph = SPANISH_ALPHABET.charAt(Math.abs(step) % SPANISH_ALPHABET.length) || 'R';
          } else {
            const targetX = finalOriginX + spec.focalIndex * finalGap;
            const approach = easeInOutCubic(redP * 0.72);
            x = lerp(departX, targetX, approach);
            y = lerp(departY, finalCenterY, approach) - Math.sin(redP * Math.PI) * 16;
            z = lerp(14, 24, redP);
            ry = (1 - redP) * 95 * spec.rotSign;
            scale = lerp(focalGridScale, 0.92, redP);
            // Keep cycling until final alignment lock begins so PARÉ doesn't settle prematurely
            glyph = SPANISH_ALPHABET.charAt((Math.floor(t * 7) + spec.id) % SPANISH_ALPHABET.length) || 'A';
          }
        } else {
          // 5.70–6.40s: RAZOR-SHARP FINAL ALIGNMENT -> 6.40s+: BRAND HOLD (1:1 native scale(1))
          const endDrift = liveOffset(4.6);
          const departX = searchX + endDrift.ox;
          const departY = searchY + endDrift.oy;

          if (!isFocal) {
            opacity = 0;
            scale = 0.65;
            x = departX;
            y = departY;
          } else {
            const staggerStart = 5.7 + spec.focalIndex * 0.14; // 5.70, 5.84, 5.98, 6.12 -> locked by 6.40
            const lockP = easeOutCubic((t - staggerStart) / 0.28);
            const targetX = finalOriginX + spec.focalIndex * finalGap;
            const preX = lerp(departX, targetX, 0.72);
            const preY = lerp(departY, finalCenterY, 0.72);
            x = lerp(preX, targetX, lockP);
            y = lerp(preY, finalCenterY, lockP);
            z = lerp(24, 0, lockP);
            ry = lerp(20 * spec.rotSign, 0, lockP);
            rx = 0;
            rz = 0;
            scale = lerp(0.92, 1, lockP);
            opacity = 1;
            glyph = lockP > 0.35 ? spec.finalGlyph : (SPANISH_ALPHABET.charAt((Math.floor(t * 7) + spec.id) % SPANISH_ALPHABET.length) || 'A');
          }
        }

        el.style.width = `${ownSize.toFixed(1)}px`;
        el.style.height = `${ownSize.toFixed(1)}px`;
        if (isFocal) {
          el.style.fontSize = `${Math.round(ownSize * 0.38)}px`;
        }
        el.style.opacity = opacity.toFixed(3);

        // Once completely locked (t >= 6.40), flatten transform to 2D integer px translate so browser rasterizes crisp 1:1 glyphs
        if (isFocal && t >= LOCK_TIME_S) {
          el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        } else {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        }

        if (el.textContent !== glyph) {
          el.textContent = glyph;
        }
        el.dataset.wordActive = wordHighlighted ? 'true' : 'false';
        el.dataset.accent = spec.focalIndex === 3 && t >= 6.15 ? 'true' : 'false';
      }
    },
    [field, isMobile],
  );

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
        <h1 className="sr-only">PARÉ — {copy.headline}</h1>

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
