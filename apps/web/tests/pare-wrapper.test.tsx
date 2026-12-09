// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { detectInitialLocale } from '../src/i18n';
import { PareCrosswordIntro } from '../src/pare/PareCrosswordIntro';
import { PareHomepage } from '../src/pare/PareHomepage';
import { PareNoScriptFallback } from '../src/pare/PareNoScriptFallback';

describe('PARÉ Spanish-first locale & wrapper', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('defaults first-time visitors to Spanish (es-ES)', () => {
    expect(detectInitialLocale()).toBe('es-ES');
  });

  it('respects persisted manual English preference', () => {
    window.localStorage.setItem('open-design:locale', 'en');
    window.localStorage.setItem('open-design:locale-source', 'manual');
    expect(detectInitialLocale()).toBe('en');
  });

  it('renders 36 desktop tiles, stays active at 5.50s, and resolves to P, A, R, É at 6.40s', () => {
    render(<PareCrosswordIntro locale="es-MX" />);
    const field = screen.getByTestId('pare-crossword-field');
    const tiles = field.querySelectorAll('.pare-cw-tile');
    expect(tiles.length).toBe(36);

    // Must not settle prematurely
    window.__PARE_INTRO_SEEK__?.(5.5);
    expect(window.__PARE_INTRO_STATE__?.().resolved).toBe(false);

    // Seek to 6.40s lock
    window.__PARE_INTRO_SEEK__?.(6.4);
    const focalTiles = Array.from(field.querySelectorAll('.pare-cw-tile[data-focal="true"]'));
    expect(focalTiles.map((el) => el.textContent)).toEqual(['P', 'A', 'R', 'É']);
    expect(window.__PARE_INTRO_STATE__?.().resolved).toBe(true);
  });

  it('allows immediate skip to final PARÉ state and CTA', () => {
    render(<PareCrosswordIntro locale="es-MX" />);
    const skipBtn = screen.getByTestId('pare-skip-intro');
    fireEvent.click(skipBtn);
    expect(window.__PARE_INTRO_STATE__?.().resolved).toBe(true);
    expect(window.__PARE_INTRO_STATE__?.().copyVisible).toBe(true);
    expect(screen.getByTestId('hero-open-studio').getAttribute('href')).toBe('/projects');
  });

  it('renders Spanish-first homepage with Saint-Exupéry quote and Studio CTA', () => {
    render(<PareHomepage locale="es-MX" onToggleLocale={() => {}} />);
    expect(screen.getByText('Tu criterio. Tu diseño.')).toBeTruthy();
    expect(screen.getByText('Un espacio para crear.')).toBeTruthy();
    expect(screen.getByText(/La perfección se alcanza/i)).toBeTruthy();
    expect(screen.getByText(/Antoine de Saint-Exupéry/i)).toBeTruthy();
    expect(screen.getByTestId('nav-open-studio').getAttribute('href')).toBe('/projects');
  });

  it('renders static no-JS fallback with PARÉ and Abrir estudio link', () => {
    const html = renderToStaticMarkup(<PareNoScriptFallback />);
    expect(html).toContain('Tu criterio. Tu diseño.');
    expect(html).toContain('/projects');
    expect(html).toContain('Antoine de Saint-Exupéry');
  });
});
