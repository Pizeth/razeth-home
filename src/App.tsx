/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Navbar, type LabTabId } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExpertiseSection } from './components/ExpertiseSection';
import { ProjectsSection } from './components/ProjectsSection';
import { LabSection } from './components/LabSection';
import { PlaygroundSection } from './components/PlaygroundSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { TRANSLATIONS, type Locale } from './data/translations';

const THEME_STORAGE_KEY = 'razeth-theme';
const LANG_STORAGE_KEY = 'razeth-lang';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
    } catch {
      // ignore storage access issues
    }
    return true;
  });

  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'km' || saved === 'fr' || saved === 'en') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'en';
  });

  const [requestedProjectId, setRequestedProjectId] = useState<string | null>(null);
  const [activeLabTab, setActiveLabTab] = useState<LabTabId>('atmosphere');

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage access issues
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#1a1c22' : '#e8ebf0');
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, locale);
    } catch {
      // ignore storage access issues
    }
  }, [locale]);

  const t = TRANSLATIONS[locale];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <Navbar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        locale={locale}
        onChangeLocale={setLocale}
        t={t.nav}
        onOpenProject={setRequestedProjectId}
        onSelectLabTab={setActiveLabTab}
      />
      <main className="flex-1">
        <HeroSection isDark={isDark} t={t.hero} />
        <AboutSection isDark={isDark} t={t.about} />
        <ExpertiseSection t={t.expertise} />
        <ProjectsSection
          t={t.projects}
          requestedProjectId={requestedProjectId}
          onClearRequestedProject={() => setRequestedProjectId(null)}
        />
        <LabSection
          isDark={isDark}
          t={t.lab}
          activeTab={activeLabTab}
          onTabChange={setActiveLabTab}
        />
        <PlaygroundSection
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          t={t.playground}
        />
        <ContactSection t={t.contact} />
      </main>
      <Footer t={t.footer} navT={t.nav} />
      <BackToTop />
      <Analytics />
      <SpeedInsights />
    </div>
  );
}
