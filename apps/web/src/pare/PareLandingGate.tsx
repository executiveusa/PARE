'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { PareHomepage } from './PareHomepage';
import type { PareLocale } from './brand';
import './pare.css';

function isMarketingPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/' || clean === '/inicio';
}

interface PareLandingGateProps {
  children: ReactNode;
}

/**
 * Thin PARÉ wrapper boundary.
 * - On `/` (or `/inicio`): renders the Spanish-first PARÉ Homepage with the kinetic crossword intro.
 * - On `/projects` and every Studio route: mounts the unmodified upstream Open Design `<App />`.
 */
export function PareLandingGate({ children }: PareLandingGateProps) {
  const { locale, setLocale } = useI18n();
  const [mounted, setMounted] = useState(false);
  const [pathname, setPathname] = useState<string>('/');

  useEffect(() => {
    setMounted(true);
    setPathname(window.location.pathname);
    const sync = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // Keep first hydration pass aligned with static Spanish SSR HTML to prevent React #418
  const pareLocale: PareLocale = mounted && locale === 'en' ? 'en' : 'es-MX';

  const handleToggleLocale = useCallback(() => {
    setLocale(locale === 'en' ? 'es-ES' : 'en');
  }, [locale, setLocale]);

  const handleEnterStudio = useCallback((targetPath = '/projects') => {
    if (typeof window === 'undefined') return;
    window.history.pushState({ odIndex: 1 }, '', targetPath);
    setPathname(targetPath);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  if (isMarketingPath(pathname)) {
    return (
      <PareHomepage
        locale={pareLocale}
        onToggleLocale={handleToggleLocale}
        onEnterStudio={handleEnterStudio}
      />
    );
  }

  return <>{children}</>;
}
