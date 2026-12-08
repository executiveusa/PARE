'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Pause, Play, Sparkles, Layers, PackageCheck, Sliders } from 'lucide-react';
import type { PareLocale } from './brand';

type SceneId = 'brief-to-web' | 'live-edit' | 'design-system' | 'client-handoff';

interface HyperframeScene {
  id: SceneId;
  label: { es: string; en: string };
  tag: { es: string; en: string };
  durationMs: number;
  summary: { es: string; en: string };
}

const SCENES: HyperframeScene[] = [
  {
    id: 'brief-to-web',
    label: { es: 'Brief → Portada', en: 'Brief → Landing' },
    tag: { es: 'HyperFrames · Composición en vivo', en: 'HyperFrames · Live composition' },
    durationMs: 6400,
    summary: {
      es: 'De una instrucción en español a una portada editorial lista para presentar a cliente.',
      en: 'From a plain brief to an editorial landing page ready to present to a client.',
    },
  },
  {
    id: 'live-edit',
    label: { es: 'Revisión en lienzo', en: 'Direct canvas edit' },
    tag: { es: 'HyperFrames · Edición dirigida', en: 'HyperFrames · Directed revision' },
    durationMs: 6000,
    summary: {
      es: 'Señala un bloque, pide el ajuste exacto y compara el cambio sin rehacer el proyecto.',
      en: 'Point to a block, request the exact adjustment, and watch it update without rebuilding.',
    },
  },
  {
    id: 'design-system',
    label: { es: 'Sistema → 3 piezas', en: 'System → 3 formats' },
    tag: { es: 'HyperFrames · DESIGN.md vivo', en: 'HyperFrames · Living DESIGN.md' },
    durationMs: 6400,
    summary: {
      es: 'Un solo ajuste de marca actualiza portada web, pantalla móvil y lámina de presentación.',
      en: 'One brand token update propagates across web hero, mobile screen, and pitch slide.',
    },
  },
  {
    id: 'client-handoff',
    label: { es: 'Entrega limpia', en: 'Clean handoff' },
    tag: { es: 'HyperFrames · Empaquetado real', en: 'HyperFrames · Real export' },
    durationMs: 5600,
    summary: {
      es: 'Exporta código limpio, guía de entrega y manifiesto listos para producción o equipo.',
      en: 'Export clean code, handoff guide, and manifest ready for production or client handoff.',
    },
  },
];

interface PareHyperframesDemoProps {
  locale: PareLocale;
  onEnterStudio?: (path?: string) => void;
}

export function PareHyperframesDemo({ locale, onEnterStudio }: PareHyperframesDemoProps) {
  const isEn = locale === 'en';
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0.55); // Start at a rich visible frame immediately
  const [reducedMotion, setReducedMotion] = useState(false);

  const scene = SCENES[activeIdx] ?? SCENES[0]!;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        setProgress(0.82);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(60, now - last);
      last = now;
      setProgress((prev) => {
        const next = prev + dt / scene.durationMs;
        return next >= 1 ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reducedMotion, scene.durationMs]);

  const handleSelectScene = (idx: number) => {
    setActiveIdx(idx);
    setProgress(reducedMotion ? 0.82 : 0.12);
  };

  // Phase helpers for crisp choreography
  const p = progress;
  const phaseStep = p < 0.3 ? 0 : p < 0.65 ? 1 : 2;
  const dsPaletteIdx = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
  const dsPalettes = [
    { name: 'Terracota Oaxaca', bg: '#f4f1ea', ink: '#141413', accent: '#b84a27' },
    { name: 'Bosque Valle', bg: '#eef2ee', ink: '#122119', accent: '#246646' },
    { name: 'Obsidiana Estudio', bg: '#181817', ink: '#f4f1ea', accent: '#d97745' },
  ] as const;
  const activePalette = dsPalettes[dsPaletteIdx] ?? dsPalettes[0]!;

  return (
    <div className="pare-hf-shell" data-testid="pare-hyperframes-demo">
      {/* Top scene selector bar */}
      <div className="pare-hf-topbar">
        <div className="pare-pill-tabs" role="tablist" aria-label={isEn ? 'HyperFrames demonstrations' : 'Demostraciones HyperFrames'}>
          {SCENES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeIdx === idx}
              className="pare-pill-tab"
              onClick={() => handleSelectScene(idx)}
            >
              {isEn ? item.label.en : item.label.es}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="pare-circle-btn"
            aria-label={playing ? (isEn ? 'Pause demonstration' : 'Pausar demostración') : (isEn ? 'Play demonstration' : 'Reproducir demostración')}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Live HyperFrames viewport */}
      <div className="pare-showcase-frame">
        <div className="pare-showcase-chrome">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="pare-chrome-dots" aria-hidden="true">
              <span className="pare-chrome-dot" />
              <span className="pare-chrome-dot" />
              <span className="pare-chrome-dot" />
            </div>
            <span style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '12px' }}>
              {isEn ? scene.tag.en : scene.tag.es}
            </span>
          </div>
          <span style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '12px', color: 'var(--pare-accent)' }}>
            {(p * (scene.durationMs / 1000)).toFixed(1)}s / {(scene.durationMs / 1000).toFixed(1)}s
          </span>
        </div>

        <div className="pare-hf-stage">
          {/* SCENE 1: BRIEF -> PORTADA EDITORIAL */}
          {scene.id === 'brief-to-web' && (
            <div className="pare-hf-split">
              <div className="pare-hf-panel">
                <div className="pare-hf-eyebrow">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>{isEn ? 'Studio brief' : 'Brief en español'}</span>
                </div>
                <p className="pare-hf-prompt">
                  “{isEn
                    ? 'Design an editorial site for Casa Barro Oaxaca: warm mineral palette, clear booking CTA, zero clutter.'
                    : 'Diseña la portada editorial de Casa Barro Oaxaca: paleta mineral cálida, reserva clara y cero relleno.'}”
                </p>
                <div className="pare-hf-checklist">
                  {[
                    isEn ? 'Palette locked (#F4F1EA · #B84A27)' : 'Paleta fijada (#F4F1EA · #B84A27)',
                    isEn ? 'Editorial hierarchy composed' : 'Jerarquía editorial compuesta',
                    isEn ? 'Responsive preview ready' : 'Vista previa responsiva lista',
                  ].map((step, i) => (
                    <div key={step} className="pare-hf-step" data-done={phaseStep >= i ? 'true' : 'false'}>
                      <span className="pare-hf-step-dot">
                        {phaseStep >= i && <Check size={11} strokeWidth={2.5} aria-hidden="true" />}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pare-hf-canvas" data-stage={phaseStep}>
                <div className="pare-hf-mock-nav">
                  <span style={{ fontWeight: 700, letterSpacing: '-0.02em' }}>CASA BARRO</span>
                  <span style={{ fontSize: '11px', opacity: 0.65 }}>Oaxaca · MX</span>
                </div>
                <div
                  className="pare-hf-mock-hero"
                  style={{
                    opacity: phaseStep >= 1 ? 1 : 0.45,
                    transform: `translateY(${phaseStep >= 1 ? 0 : 10}px)`,
                  }}
                >
                  <div style={{ fontFamily: 'var(--pare-font-display)', fontSize: 'clamp(22px, 2.4vw, 32px)', fontWeight: 600, lineHeight: 1.06, letterSpacing: '-0.03em' }}>
                    {isEn ? 'Ceramics shaped by hand and fire.' : 'Cerámica moldeada a mano y fuego.'}
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--pare-muted)', maxWidth: '34ch', lineHeight: 1.5 }}>
                    {isEn
                      ? 'Small-batch stoneware crafted in San Agustín Etla for architecture and hospitality.'
                      : 'Piezas de gres en lotes cortos hechas en San Agustín Etla para arquitectura y hospitalidad.'}
                  </p>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      borderRadius: '9999px',
                      background: phaseStep >= 2 ? '#b84a27' : '#141413',
                      color: '#f4f1ea',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      width: 'fit-content',
                      transition: 'background-color 0.35s var(--pare-ease)',
                    }}
                  >
                    {isEn ? 'Book studio visit' : 'Agendar visita al taller'} →
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: DIRECT CANVAS REVISION */}
          {scene.id === 'live-edit' && (
            <div className="pare-hf-split">
              <div className="pare-hf-panel">
                <div className="pare-hf-eyebrow">
                  <Sliders size={14} aria-hidden="true" />
                  <span>{isEn ? 'Directed revision' : 'Ajuste puntual en el mismo archivo'}</span>
                </div>
                <p className="pare-hf-prompt">
                  “{isEn
                    ? 'Raise headline contrast, tighten top padding, and switch primary action to Schedule consultation.'
                    : 'Sube el contraste del titular, compacta el margen superior y cambia la acción a Agendar consulta.'}”
                </p>
                <div className="pare-hf-diff-pill" data-active={phaseStep >= 1 ? 'true' : 'false'}>
                  <span>index.html</span>
                  <span>{phaseStep >= 2 ? (isEn ? 'Updated in place' : 'Actualizado en sitio') : (isEn ? 'Applying diff…' : 'Aplicando ajuste…')}</span>
                </div>
              </div>

              <div
                className="pare-hf-canvas"
                style={{
                  background: phaseStep >= 1 ? '#141413' : '#e6e2d9',
                  color: phaseStep >= 1 ? '#f4f1ea' : '#5c5852',
                  transition: 'background-color 0.45s var(--pare-ease), color 0.45s var(--pare-ease)',
                }}
              >
                <div className="pare-hf-mock-nav" style={{ borderColor: phaseStep >= 1 ? 'rgba(244,241,234,0.16)' : 'rgba(20,20,19,0.12)' }}>
                  <span style={{ fontWeight: 700 }}>ESTUDIO NORTE</span>
                  <span style={{ fontSize: '11px', opacity: 0.7 }}>{phaseStep >= 2 ? 'v2 · Afinada' : 'v1 · Borrador'}</span>
                </div>
                <div className="pare-hf-mock-hero">
                  <div style={{ fontFamily: 'var(--pare-font-display)', fontSize: 'clamp(22px, 2.3vw, 30px)', fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
                    {isEn ? 'Architecture built for natural light.' : 'Arquitectura diseñada para la luz natural.'}
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      borderRadius: '9999px',
                      background: phaseStep >= 2 ? '#b84a27' : 'rgba(20,20,19,0.14)',
                      color: phaseStep >= 2 ? '#f4f1ea' : '#5c5852',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      width: 'fit-content',
                      transition: 'all 0.4s var(--pare-ease)',
                    }}
                  >
                    {phaseStep >= 2 ? (isEn ? 'Schedule consultation →' : 'Agendar consulta →') : (isEn ? 'Learn more' : 'Ver más')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 3: LIVING DESIGN.md -> 3 DELIVERABLES */}
          {scene.id === 'design-system' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div className="pare-hf-eyebrow">
                  <Layers size={14} aria-hidden="true" />
                  <span>DESIGN.md · {activePalette.name}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {[activePalette.bg, activePalette.ink, activePalette.accent].map((hex) => (
                    <span
                      key={hex}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        border: '1px solid var(--pare-line)',
                        background: 'var(--pare-surface)',
                        fontFamily: 'var(--pare-font-mono)',
                        fontSize: '11px',
                      }}
                    >
                      <span style={{ width: 10, height: 10, borderRadius: '9999px', background: hex, border: '1px solid rgba(0,0,0,0.15)' }} />
                      {hex}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pare-hf-trio">
                {[
                  { title: isEn ? 'Web Hero' : 'Portada web', sub: isEn ? 'Landing page' : 'Sitio principal' },
                  { title: isEn ? 'Mobile App' : 'App móvil', sub: isEn ? 'Booking flow' : 'Flujo de reserva' },
                  { title: isEn ? 'Client Deck' : 'Presentación', sub: isEn ? 'Proposal slide' : 'Propuesta ejecutiva' },
                ].map((card) => (
                  <div
                    key={card.title}
                    style={{
                      borderRadius: '20px',
                      padding: '20px',
                      background: activePalette.bg,
                      color: activePalette.ink,
                      border: '1px solid var(--pare-line-strong)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '164px',
                      transition: 'background-color 0.45s var(--pare-ease), color 0.45s var(--pare-ease)',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontFamily: 'var(--pare-font-mono)', opacity: 0.72 }}>{card.sub}</div>
                    <div style={{ fontFamily: 'var(--pare-font-display)', fontSize: '20px', fontWeight: 600, letterSpacing: '-0.02em' }}>
                      {card.title}
                    </div>
                    <div
                      style={{
                        height: '8px',
                        width: '48%',
                        borderRadius: '9999px',
                        background: activePalette.accent,
                        transition: 'background-color 0.45s var(--pare-ease)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 4: CLEAN CLIENT HANDOFF */}
          {scene.id === 'client-handoff' && (
            <div className="pare-hf-split">
              <div className="pare-hf-panel">
                <div className="pare-hf-eyebrow">
                  <PackageCheck size={14} aria-hidden="true" />
                  <span>{isEn ? 'Zero lock-in export' : 'Exportación sin candados'}</span>
                </div>
                <p className="pare-hf-prompt">
                  {isEn
                    ? 'Every approved project downloads as clean HTML/CSS, handoff notes, and structured manifest.'
                    : 'Cada proyecto aprobado se descarga como HTML/CSS limpio, guía de entrega y manifiesto estructurado.'}
                </p>
              </div>
              <div className="pare-hf-canvas" style={{ gap: '10px', justifyContent: 'center' }}>
                {[
                  { file: 'index.html', size: '18.4 KB', readyAt: 0 },
                  { file: 'DESIGN-HANDOFF.md', size: '4.2 KB', readyAt: 1 },
                  { file: 'DESIGN-MANIFEST.json', size: '1.9 KB', readyAt: 2 },
                ].map((f) => (
                  <div
                    key={f.file}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '14px',
                      border: '1px solid var(--pare-line)',
                      background: phaseStep >= f.readyAt ? '#ffffff' : 'rgba(255,255,255,0.45)',
                      opacity: phaseStep >= f.readyAt ? 1 : 0.55,
                      transition: 'all 0.35s var(--pare-ease)',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '13px', fontWeight: 600 }}>{f.file}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--pare-accent)', fontWeight: 600 }}>
                      {f.size}
                      {phaseStep >= f.readyAt && <Check size={14} aria-hidden="true" />}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Timeline Scrubber + Action Footer */}
        <div className="pare-hf-footer">
          <div className="pare-hf-scrubber-wrap">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(p * 100)}
              onChange={(e) => {
                setPlaying(false);
                setProgress(Number(e.target.value) / 100);
              }}
              aria-label={isEn ? 'Timeline position' : 'Línea de tiempo de la demostración'}
              className="pare-hf-scrubber"
            />
            <span style={{ fontSize: '13px', color: 'var(--pare-muted)' }}>
              {isEn ? scene.summary.en : scene.summary.es}
            </span>
          </div>

          <a
            href="/projects"
            onClick={(e) => {
              if (onEnterStudio) {
                e.preventDefault();
                onEnterStudio('/projects');
              }
            }}
            className="pare-btn-primary"
          >
            {isEn ? 'Try this in Studio' : 'Probar en el estudio'}
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
