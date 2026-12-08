'use client';

import { useState } from 'react';
import { motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Copy, Layers, Menu, Sliders, Sparkles, Terminal, X } from 'lucide-react';
import {
  PARE_COPY,
  PARE_DELIVERABLES,
  PARE_TOOLS,
  PARE_WORKFLOW_STAGES,
  type PareLocale,
} from './brand';
import { PareCrosswordIntro } from './PareCrosswordIntro';
import { PareHyperframesDemo } from './PareHyperframesDemo';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

interface PareHomepageProps {
  locale: PareLocale;
  onToggleLocale: () => void;
  onEnterStudio?: (path?: string) => void;
}

export function PareHomepage({ locale, onToggleLocale, onEnterStudio }: PareHomepageProps) {
  const isEn = locale === 'en';
  const t = isEn ? PARE_COPY.en : PARE_COPY.es;

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [dsTab, setDsTab] = useState<'tokens' | 'rules' | 'preview'>('tokens');
  const [refineView, setRefineView] = useState<'before' | 'after'>('after');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalDialog, setLegalDialog] = useState<'privacy' | 'terms' | null>(null);
  const [copiedCmdId, setCopiedCmdId] = useState<string | null>(null);
  const [funnelTrack, setFunnelTrack] = useState<'studio' | 'independent' | 'inhouse'>('studio');

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const handleCopyCommand = (id: string, cmd: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cmd);
    }
    setCopiedCmdId(id);
    window.setTimeout(() => {
      setCopiedCmdId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const activeStage = PARE_WORKFLOW_STAGES[activeStageIdx] ?? PARE_WORKFLOW_STAGES[0]!;

  const handleStudioNav = (e: React.MouseEvent<HTMLAnchorElement>, path = '/projects') => {
    if (onEnterStudio) {
      e.preventDefault();
      onEnterStudio(path);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="pare-root" lang={isEn ? 'en' : 'es-MX'}>
        <a href="#contenido-principal" className="pare-skip">
          {t.skipToContent}
        </a>

        {/* Persistent Top Navigation — Krug 4 links + circular lang toggle + 1 dominant oval CTA */}
        <header className="pare-nav">
          <div className="pare-wrap pare-nav-inner">
            <a href="#inicio" className="pare-wordmark" aria-label="PARÉ">
              PAR<span className="pare-wordmark-accent">É</span>
            </a>

            <nav className="pare-nav-links" aria-label={isEn ? 'Primary navigation' : 'Navegación principal'}>
              <a href="#estudio" className="pare-nav-link">{t.nav.studio}</a>
              <a href="#proceso" className="pare-nav-link">{t.nav.process}</a>
              <a href="#sistemas" className="pare-nav-link">{t.nav.systems}</a>
              <a href="#herramientas" className="pare-nav-link">{t.nav.tools}</a>
            </nav>

            <div className="pare-nav-actions">
              <button
                type="button"
                onClick={onToggleLocale}
                className="pare-circle-btn"
                aria-label={t.nav.switchLangLabel}
                title={t.nav.switchLangLabel}
                data-testid="pare-locale-toggle"
              >
                {t.nav.switchLang}
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="pare-circle-btn pare-mobile-menu-btn"
                aria-label={isEn ? 'Toggle menu' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                data-testid="pare-mobile-menu-btn"
              >
                {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
              <a
                href="/projects"
                onClick={(e) => handleStudioNav(e, '/projects')}
                className="pare-btn-primary"
                data-testid="nav-open-studio"
              >
                {t.nav.openStudio}
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
          <motion.div className="pare-scroll-bar" style={{ scaleX: scrollScaleX }} aria-hidden="true" />
        </header>

        {mobileMenuOpen && (
          <nav
            className="pare-mobile-drawer"
            aria-label={isEn ? 'Mobile navigation' : 'Navegación móvil'}
          >
            <a href="#estudio" className="pare-nav-link" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.studio}
            </a>
            <a href="#proceso" className="pare-nav-link" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.process}
            </a>
            <a href="#sistemas" className="pare-nav-link" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.systems}
            </a>
            <a href="#herramientas" className="pare-nav-link" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.tools}
            </a>
          </nav>
        )}

        <main id="contenido-principal">
          {/* SECTION: SIGNATURE KINETIC CROSSWORD ENTRANCE */}
          <div id="inicio">
            <PareCrosswordIntro locale={locale} studioHref="/projects" />
          </div>

          {/* SECTION: LIVE HYPERFRAMES DEMONSTRATIONS */}
          <section id="demos" className="pare-section pare-band-paper">
            <div className="pare-wrap">
              <motion.div
                className="pare-section-head"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: REVEAL_EASE }}
              >
                <h2 className="pare-h2">
                  {isEn ? 'See PARÉ work in real time.' : 'Ve cómo trabaja PARÉ en vivo.'}
                </h2>
                <p className="pare-lead">
                  {isEn
                    ? 'Interactive HyperFrames sequences showing real Spanish briefs, directed edits, living brand systems, and clean client handoffs.'
                    : 'Secuencias interactivas con HyperFrames: del brief en español a la revisión en lienzo, sistemas de marca vivos y entrega lista para cliente.'}
                </p>
              </motion.div>

              <PareHyperframesDemo locale={locale} onEnterStudio={onEnterStudio} />
            </div>
          </section>

          {/* SECTION: THE STUDIO (Stone tonal shift) */}
          <section id="estudio" className="pare-section pare-band-stone">
            <div className="pare-wrap">
              <motion.div
                className="pare-section-head"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: REVEAL_EASE }}
              >
                <h2 className="pare-h2">{t.studioSection.heading}</h2>
                <p className="pare-lead">{t.studioSection.body}</p>
              </motion.div>

              <motion.div
                className="pare-showcase-frame"
                initial={{ opacity: 0, y: 24, scale: 0.99 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: REVEAL_EASE }}
              >
                <div className="pare-showcase-chrome">
                  <div className="pare-chrome-dots" aria-hidden="true">
                    <span className="pare-chrome-dot" />
                    <span className="pare-chrome-dot" />
                    <span className="pare-chrome-dot" />
                  </div>
                  <span>PARÉ Studio · Open Design 0.27.4</span>
                  <a
                    href="/projects"
                    onClick={(e) => handleStudioNav(e, '/projects')}
                    style={{ color: 'var(--pare-accent)', fontWeight: 600, textDecoration: 'none' }}
                  >
                    {t.studioSection.primaryCta} ↗
                  </a>
                </div>
                <img
                  src="/pare-studio-live.webp"
                  alt={isEn ? 'PARÉ Studio workspace built on Open Design' : 'Espacio de trabajo de PARÉ Studio sobre Open Design'}
                  className="pare-media-img"
                  loading="eager"
                />
              </motion.div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '14px 32px',
                  marginTop: '28px',
                }}
              >
                {t.studioSection.highlights.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '15px',
                      fontWeight: 500,
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '9999px',
                        background: 'var(--pare-accent-soft)',
                        color: 'var(--pare-accent)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION: 4-STAGE CREATION WORKFLOW (Paper tonal shift) */}
          <section id="proceso" className="pare-section pare-band-paper">
            <div className="pare-wrap">
              <motion.div
                className="pare-section-head"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: REVEAL_EASE }}
              >
                <h2 className="pare-h2">{t.workflowSection.heading}</h2>
                <p className="pare-lead">{t.workflowSection.body}</p>
              </motion.div>

              <div className="pare-workflow-grid">
                <div className="pare-stage-list" role="tablist" aria-label={t.workflowSection.heading}>
                  {PARE_WORKFLOW_STAGES.map((stage, idx) => (
                    <button
                      key={stage.id}
                      type="button"
                      role="tab"
                      aria-selected={activeStageIdx === idx}
                      className="pare-stage-btn"
                      onClick={() => setActiveStageIdx(idx)}
                    >
                      <span className="pare-stage-label">
                        {isEn ? stage.label.en : stage.label.es}
                      </span>
                      <span className="pare-stage-desc">
                        {isEn ? stage.detail.en : stage.detail.es}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pare-showcase-frame" role="tabpanel">
                  <div className="pare-showcase-chrome">
                    <span style={{ fontWeight: 600, color: 'var(--pare-ink)' }}>
                      {isEn ? activeStage.title.en : activeStage.title.es}
                    </span>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        background: 'var(--pare-accent-soft)',
                        color: 'var(--pare-accent)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {isEn ? activeStage.statusTag.en : activeStage.statusTag.es}
                    </span>
                  </div>
                  <div
                    style={{
                      padding: '18px 22px',
                      borderBottom: '1px solid var(--pare-line)',
                      background: 'var(--pare-surface)',
                      fontSize: '14px',
                      lineHeight: 1.55,
                      color: 'var(--pare-muted)',
                    }}
                  >
                    “{isEn ? activeStage.promptSample.en : activeStage.promptSample.es}”
                  </div>
                  <img
                    src={activeStage.image}
                    alt={isEn ? activeStage.title.en : activeStage.title.es}
                    className="pare-media-img"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION: WHAT DESIGNERS CAN CREATE (Stone tonal shift, asymmetric 7/5 rhythm) */}
          <section className="pare-section pare-band-stone">
            <div className="pare-wrap">
              <motion.div
                className="pare-section-head"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: REVEAL_EASE }}
              >
                <h2 className="pare-h2">{t.deliverablesSection.heading}</h2>
                <p className="pare-lead">{t.deliverablesSection.body}</p>
              </motion.div>

              <div className="pare-deliverables-grid">
                {PARE_DELIVERABLES.map((item, index) => {
                  const span = index % 4 === 0 || index % 4 === 3 ? '7' : '5';
                  return (
                    <motion.a
                      key={item.id}
                      href="/projects"
                      onClick={(e) => handleStudioNav(e, '/projects')}
                      className="pare-deliv-card"
                      data-span={span}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.6, delay: (index % 2) * 0.08, ease: REVEAL_EASE }}
                    >
                      <div className="pare-deliv-frame">
                        <img
                          src={item.image}
                          alt={isEn ? item.title.en : item.title.es}
                          className="pare-media-img"
                          loading="eager"
                        />
                      </div>
                      <div className="pare-deliv-meta">
                        <span className="pare-deliv-cat">
                          {isEn ? item.category.en : item.category.es}
                        </span>
                        <h3 className="pare-deliv-title">
                          {isEn ? item.title.en : item.title.es}
                        </h3>
                        <p className="pare-deliv-desc">
                          {isEn ? item.description.en : item.description.es}
                        </p>
                      </div>
                    </motion.a>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION: YOUR DESIGN SYSTEM (Paper tonal shift) */}
          <section id="sistemas" className="pare-section pare-band-paper">
            <div className="pare-wrap">
              <div className="pare-split-panel">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: REVEAL_EASE }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
                >
                  <h2 className="pare-h2">{t.designSystemSection.heading}</h2>
                  <p className="pare-lead">{t.designSystemSection.body}</p>

                  <div className="pare-pill-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={dsTab === 'tokens'}
                      className="pare-pill-tab"
                      onClick={() => setDsTab('tokens')}
                    >
                      {t.designSystemSection.tabTokens}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={dsTab === 'rules'}
                      className="pare-pill-tab"
                      onClick={() => setDsTab('rules')}
                    >
                      {t.designSystemSection.tabRules}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={dsTab === 'preview'}
                      className="pare-pill-tab"
                      onClick={() => setDsTab('preview')}
                    >
                      {t.designSystemSection.tabPreview}
                    </button>
                  </div>

                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--pare-muted)' }}>
                    {t.designSystemSection.catalogNote}
                  </p>
                </motion.div>

                <div className="pare-showcase-frame" style={{ padding: '28px' }}>
                  {dsTab === 'tokens' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600 }}>
                        <Layers size={18} aria-hidden="true" />
                        <span>DESIGN.md · Taller Editorial</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                        {[
                          { name: 'Papel', hex: '#F4F1EA' },
                          { name: 'Piedra', hex: '#EAE5DB' },
                          { name: 'Obsidiana', hex: '#141413' },
                          { name: 'Terracota', hex: '#B84A27' },
                        ].map((swatch) => (
                          <div key={swatch.hex} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div
                              style={{
                                height: '64px',
                                borderRadius: '16px',
                                background: swatch.hex,
                                border: '1px solid var(--pare-line)',
                              }}
                            />
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{swatch.name}</span>
                            <span style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '11px', color: 'var(--pare-muted)' }}>
                              {swatch.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div
                        style={{
                          padding: '18px 20px',
                          borderRadius: '18px',
                          background: 'var(--pare-paper)',
                          border: '1px solid var(--pare-line)',
                        }}
                      >
                        <div style={{ fontFamily: 'var(--pare-font-display)', fontSize: '26px', fontWeight: 600 }}>
                          Aa Bb Cc · Diseño con carácter
                        </div>
                        <div style={{ fontSize: '14px', color: 'var(--pare-muted)', marginTop: '6px' }}>
                          Bricolage Grotesque + Albert Sans · Contraste WCAG AA verificado
                        </div>
                      </div>
                    </div>
                  )}

                  {dsTab === 'rules' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '12px', color: 'var(--pare-accent)' }}>
                        brand/DESIGN.md
                      </div>
                      <pre
                        style={{
                          margin: 0,
                          padding: '18px',
                          borderRadius: '18px',
                          background: 'var(--pare-paper)',
                          border: '1px solid var(--pare-line)',
                          fontFamily: 'var(--pare-font-mono)',
                          fontSize: '12.5px',
                          lineHeight: 1.65,
                          overflowX: 'auto',
                        }}
                      >
{`# Sistema de marca
- Voz: directa, profesional, español de México
- Geometría: contenedores suaves (rounded-2xl / full)
- Acento único: #B84A27 (terracota mineral)
- Ritmo: un mensaje dominante por pantalla
- Regla de salida: cero relleno decorativo`}
                      </pre>
                    </div>
                  )}

                  {dsTab === 'preview' && (
                    <img
                      src="/community-templates/pitch-deck.webp"
                      alt={isEn ? 'Design system applied to a project deck' : 'Sistema de diseño aplicado en un proyecto'}
                      className="pare-media-img"
                      style={{ borderRadius: '18px' }}
                      loading="eager"
                    />
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION: EDIT AND REFINE + SKILLS (Stone tonal shift) */}
          <section className="pare-section pare-band-stone">
            <div className="pare-wrap">
              <div className="pare-split-panel">
                <div className="pare-showcase-frame" style={{ padding: '24px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginBottom: '18px',
                    }}
                  >
                    <div className="pare-pill-tabs" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={refineView === 'before'}
                        className="pare-pill-tab"
                        onClick={() => setRefineView('before')}
                      >
                        {t.refineSection.beforeLabel}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={refineView === 'after'}
                        className="pare-pill-tab"
                        onClick={() => setRefineView('after')}
                      >
                        {t.refineSection.afterLabel}
                      </button>
                    </div>
                    <Sliders size={18} style={{ color: 'var(--pare-muted)' }} aria-hidden="true" />
                  </div>

                  {refineView === 'before' ? (
                    <div
                      style={{
                        borderRadius: '20px',
                        padding: '24px',
                        background: '#e5e5e5',
                        border: '1px solid rgba(0,0,0,0.12)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      <div style={{ fontSize: '18px', fontWeight: 500, color: '#666' }}>
                        {isEn ? 'Generic Studio Homepage' : 'Portada genérica sin jerarquía'}
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: '#777', lineHeight: 1.4 }}>
                        {t.refineSection.beforeNote}
                      </p>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <span style={{ padding: '8px 12px', background: '#bbb', fontSize: '12px', borderRadius: '4px' }}>
                          Botón 1
                        </span>
                        <span style={{ padding: '8px 12px', background: '#ccc', fontSize: '12px', borderRadius: '4px' }}>
                          Botón 2
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        borderRadius: '20px',
                        padding: '28px',
                        background: 'var(--pare-paper)',
                        border: '1px solid var(--pare-accent)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--pare-font-display)',
                          fontSize: '26px',
                          fontWeight: 600,
                          letterSpacing: '-0.03em',
                          lineHeight: 1.1,
                        }}
                      >
                        {isEn ? 'Editorial Clarity, Tuned by Hand' : 'Claridad editorial afinada al detalle'}
                      </div>
                      <p style={{ margin: 0, fontSize: '14px', color: 'var(--pare-muted)', lineHeight: 1.55 }}>
                        {t.refineSection.afterNote}
                      </p>
                      <div>
                        <a
                          href="/projects"
                          onClick={(e) => handleStudioNav(e, '/projects')}
                          className="pare-btn-primary"
                        >
                          {t.nav.openStudio}
                          <ArrowRight size={15} aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: REVEAL_EASE }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
                >
                  <h2 className="pare-h2">{t.refineSection.heading}</h2>
                  <p className="pare-lead">{t.refineSection.body}</p>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--pare-line)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600 }}>
                      <Sparkles size={18} style={{ color: 'var(--pare-accent)' }} aria-hidden="true" />
                      <span>{t.skillsSection.heading}</span>
                    </div>
                    {t.skillsSection.items.map((skill) => (
                      <div key={skill.title}>
                        <div style={{ fontWeight: 600, fontSize: '15px' }}>{skill.title}</div>
                        <div style={{ fontSize: '14px', color: 'var(--pare-muted)', lineHeight: 1.5 }}>
                          {skill.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION: CONNECT YOUR TOOLS (Paper tonal shift) */}
          <section id="herramientas" className="pare-section pare-band-paper">
            <div className="pare-wrap">
              <motion.div
                className="pare-section-head"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: REVEAL_EASE }}
              >
                <h2 className="pare-h2">{t.toolsSection.heading}</h2>
                <p className="pare-lead">{t.toolsSection.body}</p>
              </motion.div>

              <div className="pare-tools-grid">
                {PARE_TOOLS.map((tool) => (
                  <div key={tool.id} className="pare-tool-plate">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div className="pare-icon-medallion">
                          <img src={tool.icon} alt="" width={24} height={24} aria-hidden="true" />
                        </div>
                        <div>
                          <div style={{ fontFamily: 'var(--pare-font-display)', fontSize: '20px', fontWeight: 600 }}>
                            {tool.name}
                          </div>
                          <div style={{ fontSize: '13px', color: 'var(--pare-muted)' }}>
                            {isEn ? tool.role.en : tool.role.es}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: 'var(--pare-muted)' }}>
                      {isEn ? tool.detail.en : tool.detail.es}
                    </p>

                    {tool.command && (
                      <div className="pare-code-chip" aria-label={tool.command}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <Terminal size={13} style={{ display: 'inline', marginRight: '8px', verticalAlign: '-2px' }} aria-hidden="true" />
                          {tool.command}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCommand(tool.id, tool.command!)}
                          className="pare-copy-btn"
                          aria-label={isEn ? `Copy ${tool.name} command` : `Copiar comando de ${tool.name}`}
                        >
                          {copiedCmdId === tool.id ? (
                            <>
                              <Check size={13} aria-hidden="true" />
                              {isEn ? 'Copied' : 'Copiado'}
                            </>
                          ) : (
                            <>
                              <Copy size={13} aria-hidden="true" />
                              {isEn ? 'Copy' : 'Copiar'}
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--pare-accent)' }}>
                      {isEn ? tool.status.en : tool.status.es}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION: SAINT-EXUPÉRY PHILOSOPHY MOMENT (Obsidian tonal shift) */}
          <section className="pare-section pare-band-obsidian pare-quote-band">
            <div className="pare-wrap">
              <motion.blockquote
                style={{ margin: 0 }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: REVEAL_EASE }}
              >
                <p className="pare-quote-text">{t.quoteSection.quote}</p>
                <footer className="pare-quote-author">— {t.quoteSection.author}</footer>
              </motion.blockquote>
            </div>
          </section>

          {/* SECTION: SELF-QUALIFYING INBOUND DESIGN FUNNEL & FINAL ACTION (Paper tonal shift) */}
          <section id="acceso" className="pare-section pare-band-paper">
            <div className="pare-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '24px' }}>
              <h2 className="pare-h2">{t.finalCta.heading}</h2>
              <p className="pare-lead">
                {isEn
                  ? 'Built for studios, art directors, and in-house teams delivering real client work. Pick how you plan to use PARÉ.'
                  : 'Pensado para estudios, directores de arte y equipos internos que entregan trabajo real a clientes. Elige cómo vas a usar PARÉ.'}
              </p>

              <div className="pare-funnel-card">
                <div className="pare-funnel-tracks" role="group" aria-label={isEn ? 'Select your studio profile' : 'Selecciona tu perfil de uso'}>
                  {[
                    {
                      id: 'studio' as const,
                      title: isEn ? 'Design studio / Agency' : 'Estudio o agencia',
                      desc: isEn ? 'Client sites, decks & brand systems' : 'Sitios, decks y sistemas para clientes',
                    },
                    {
                      id: 'independent' as const,
                      title: isEn ? 'Independent director' : 'Diseñador independiente',
                      desc: isEn ? 'Ship agency-grade work solo' : 'Entregas de agencia sin equipo extra',
                    },
                    {
                      id: 'inhouse' as const,
                      title: isEn ? 'In-house / Own server' : 'En casa / Servidor propio',
                      desc: isEn ? 'Sovereign studio + Claude & Codex MCP' : 'Estudio propio + MCP con Claude y Codex',
                    },
                  ].map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      aria-pressed={funnelTrack === track.id}
                      className="pare-funnel-track"
                      onClick={() => setFunnelTrack(track.id)}
                    >
                      <span style={{ fontFamily: 'var(--pare-font-display)', fontSize: '16px', fontWeight: 600 }}>
                        {track.title}
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--pare-muted)', lineHeight: 1.45 }}>
                        {track.desc}
                      </span>
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--pare-line)',
                  }}
                >
                  <div style={{ maxWidth: '46ch', fontSize: '14px', lineHeight: 1.55, color: 'var(--pare-muted)' }}>
                    {funnelTrack === 'inhouse'
                      ? (isEn
                          ? 'Open the upgraded Open Design 0.27.4 Studio directly on your connected server and link Claude or Codex via MCP.'
                          : 'Abre directamente el estudio Open Design 0.27.4 sobre tu servidor conectado y enlaza Claude o Codex vía MCP.')
                      : (isEn
                          ? 'Founding Cohort (Mexico & LATAM): hosted Spanish-first Studio, curated DESIGN.md starter systems, and direct onboarding for teams ready to ship.'
                          : 'Cohorte Fundadores (México y LATAM): estudio hospedado en español, sistemas DESIGN.md curados e integración directa para equipos listos para entregar.')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    <a
                      href="/projects"
                      onClick={(e) => handleStudioNav(e, '/projects')}
                      className="pare-btn-primary pare-btn-primary-lg"
                    >
                      {t.finalCta.primaryCta}
                      <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                    </a>
                    <a
                      href="/integrations"
                      onClick={(e) => handleStudioNav(e, '/integrations')}
                      className="pare-btn-secondary pare-btn-secondary-lg"
                    >
                      {t.finalCta.secondaryCta}
                      <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="pare-footer">
          <div className="pare-wrap">
            <div className="pare-footer-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span className="pare-wordmark">
                  PAR<span className="pare-wordmark-accent">É</span>
                </span>
                <span style={{ fontSize: '14px', color: 'var(--pare-muted)' }}>{t.footer.tagline}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <button
                  type="button"
                  onClick={onToggleLocale}
                  className="pare-intro-pill"
                >
                  {isEn ? 'Español (México)' : 'English'}
                </button>
                <a href="/settings" onClick={(e) => handleStudioNav(e, '/settings')} className="pare-nav-link">
                  {t.footer.help}
                </a>
                <button
                  type="button"
                  onClick={() => setLegalDialog('privacy')}
                  className="pare-nav-link"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit' }}
                >
                  {t.footer.privacy}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDialog('terms')}
                  className="pare-nav-link"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit' }}
                >
                  {t.footer.terms}
                </button>
              </div>
            </div>

            <div className="pare-footer-bottom">
              <span>{t.footer.attribution}</span>
              <span style={{ fontFamily: 'var(--pare-font-mono)', fontSize: '12px' }}>
                Open Design v0.27.4 · Apache-2.0
              </span>
            </div>
          </div>
        </footer>

        {legalDialog && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={legalDialog === 'privacy' ? t.footer.privacy : t.footer.terms}
            onClick={() => setLegalDialog(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 150,
              background: 'rgba(20, 20, 19, 0.56)',
              backdropFilter: 'blur(6px)',
              display: 'grid',
              placeItems: 'center',
              padding: '24px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(540px, 100%)',
                borderRadius: '28px',
                background: 'var(--pare-paper)',
                border: '1px solid var(--pare-line-strong)',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <h2 style={{ margin: 0, fontFamily: 'var(--pare-font-display)', fontSize: '24px', fontWeight: 600 }}>
                  {legalDialog === 'privacy' ? t.footer.privacy : t.footer.terms}
                </h2>
                <button
                  type="button"
                  onClick={() => setLegalDialog(null)}
                  className="pare-circle-btn"
                  aria-label={isEn ? 'Close dialog' : 'Cerrar ventana'}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              {legalDialog === 'privacy' ? (
                <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.65, color: 'var(--pare-muted)' }}>
                  {isEn
                    ? 'PARÉ runs local-first over your authorized Open Design server. Projects, design systems, and generated files remain on owner-controlled infrastructure. Language preferences are stored only in your browser localStorage.'
                    : 'PARÉ opera con prioridad local sobre tu servidor autorizado de Open Design. Tus proyectos, sistemas de diseño y archivos generados permanecen en infraestructura controlada por el propietario. Tu preferencia de idioma se guarda únicamente en el almacenamiento local de tu navegador.'}
                </p>
              ) : (
                <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.65, color: 'var(--pare-muted)' }}>
                  {isEn
                    ? 'PARÉ is a Spanish-first studio distribution built on Open Design (Apache-2.0 License). All upstream Open Design copyrights, notices, and Apache-2.0 terms remain intact. You retain ownership of every design artifact you create.'
                    : 'PARÉ es una distribución de estudio en español construida sobre Open Design bajo licencia Apache-2.0. Todos los avisos, derechos y términos de Apache-2.0 del proyecto original se conservan íntegros. Tú conservas la propiedad de cada diseño que creas.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
