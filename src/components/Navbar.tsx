import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  BRAND,
  EXPERTISE_DOMAINS,
  LOGIN_PORTALS,
  PHILOSOPHY_PRINCIPLES,
  PROJECTS,
  SUBDOMAIN_FAMILY,
} from '../data/razethData';
import { LOCALE_OPTIONS, type Locale, type Translations } from '../data/translations';
import { RazethMark } from './RazethMark';

export type LabTabId = 'atmosphere' | 'geometry' | 'duration' | 'blueprint' | 'gundam';

interface SearchEntry {
  id: string;
  group: 'section' | 'project' | 'expertise' | 'principle';
  title: string;
  subtitle: string;
  keywords: string;
  href: string;
  projectId?: string;
  labTab?: LabTabId;
}

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  t: Translations['nav'];
  onOpenProject: (projectId: string) => void;
  onSelectLabTab: (tab: LabTabId) => void;
  onOpenLogin: () => void;
}

export function Navbar({
  isDark,
  onToggleTheme,
  locale,
  onChangeLocale,
  t,
  onOpenProject,
  onSelectLabTab,
  onOpenLogin,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [sitemapOpen, setSitemapOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const [hoveredNavKey, setHoveredNavKey] = useState<string | null>(null);
  const [activeNavKey, setActiveNavKey] = useState<string>('home');

  const searchRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);
  const sitemapRef = useRef<HTMLDivElement | null>(null);
  const loginRef = useRef<HTMLDivElement | null>(null);
  const pillHostRef = useRef<HTMLDivElement | null>(null);
  const pillTargetRefs = useRef<Record<string, HTMLElement | null>>({});

  const navLinks = useMemo(
    () => [
      { key: 'about', label: t.about, href: '#about' },
      { key: 'expertise', label: t.expertise, href: '#expertise' },
      { key: 'projects', label: t.projects, href: '#projects' },
      { key: 'lab', label: t.lab, href: '#lab' },
      { key: 'playground', label: t.playground, href: '#playground' },
      { key: 'contact', label: t.contact, href: '#contact' },
    ],
    [t]
  );

  // Deterministic scroll-spy that tracks sections of any height (including tall #projects)
  useEffect(() => {
    const sectionIds = ['about', 'expertise', 'projects', 'lab', 'playground', 'contact'];
    let rafId = 0;

    const computeActiveSection = () => {
      rafId = 0;
      if (window.scrollY < 160) {
        setActiveNavKey('home');
        return;
      }

      const docEl = document.documentElement;
      if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 64) {
        setActiveNavKey(sectionIds[sectionIds.length - 1]);
        return;
      }

      const probeY = Math.max(96, Math.min(window.innerHeight * 0.3, 280));
      let current = 'home';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = id;
        }
      }

      setActiveNavKey(current);
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(computeActiveSection);
    };

    computeActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const targetNavKey = hoveredNavKey ?? (sitemapOpen ? 'sitemap' : activeNavKey);

  // Position the unified crimson sliding pill across Home logo & nav items
  useEffect(() => {
    const hostEl = pillHostRef.current;
    if (!hostEl) return;

    const measure = () => {
      const itemEl = pillTargetRefs.current[targetNavKey];
      if (!itemEl) {
        hostEl.dataset.pillReady = 'false';
        return;
      }
      const hostRect = hostEl.getBoundingClientRect();
      const itemRect = itemEl.getBoundingClientRect();
      if (!itemRect.width || !itemRect.height) {
        hostEl.dataset.pillReady = 'false';
        return;
      }
      hostEl.style.setProperty('--nav-pill-x', `${itemRect.left - hostRect.left}px`);
      hostEl.style.setProperty('--nav-pill-y', `${itemRect.top - hostRect.top}px`);
      hostEl.style.setProperty('--nav-pill-w', `${itemRect.width}px`);
      hostEl.style.setProperty('--nav-pill-h', `${itemRect.height}px`);
      hostEl.dataset.pillReady = 'true';
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(hostEl);
    Object.values(pillTargetRefs.current).forEach((el) => el && ro?.observe(el));
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [targetNavKey, navLinks]);

  const searchIndex = useMemo<SearchEntry[]>(() => {
    const sections: SearchEntry[] = [
      {
        id: 'sec-about',
        group: 'section',
        title: t.about,
        subtitle: 'Perspective & engineering philosophy',
        keywords: 'about perspective traits philosophy principles',
        href: '#about',
      },
      {
        id: 'sec-expertise',
        group: 'section',
        title: t.expertise,
        subtitle: 'Six technical engineering domains',
        keywords: 'expertise skills stack architecture backend frontend security cloud',
        href: '#expertise',
      },
      {
        id: 'sec-projects',
        group: 'section',
        title: t.projects,
        subtitle: 'Selected work & conceptual architectures',
        keywords: 'projects work portfolio systems pharmacy hr auth vercel',
        href: '#projects',
      },
      {
        id: 'sec-lab-atmo',
        group: 'section',
        title: `${t.lab} · Atmospheric Scatter`,
        subtitle: 'Terminator scattering canvas study',
        keywords: 'lab atmosphere scatter shader canvas globe',
        href: '#lab',
        labTab: 'atmosphere',
      },
      {
        id: 'sec-lab-geom',
        group: 'section',
        title: `${t.lab} · Brand Assets`,
        subtitle: 'Inspect R-in-A mark & wordmark proportions',
        keywords: 'lab logo wordmark monogram svg identity geometry',
        href: '#lab',
        labTab: 'geometry',
      },
      {
        id: 'sec-lab-dur',
        group: 'section',
        title: `${t.lab} · Duration Parser`,
        subtitle: 'Interactive TypeScript duration utility',
        keywords: 'lab duration parser typescript utility time',
        href: '#lab',
        labTab: 'duration',
      },
      {
        id: 'sec-lab-bp',
        group: 'section',
        title: `${t.lab} · GN-001R Blueprint`,
        subtitle: 'Interactive exploded-view GN Drive CAD schematic',
        keywords: 'lab gn drive blueprint exploded view gundam schematic cad trans-am',
        href: '#lab',
        labTab: 'blueprint',
      },
      {
        id: 'sec-lab-gundam',
        group: 'section',
        title: `${t.lab} · Razeth Astray Exia`,
        subtitle: 'Interactive Exia × Astray Mobile Suit hangar showcase',
        keywords: 'lab gundam exia astray red frame mbf-gn01r mobile suit trans-am sword katana gerbera hangar',
        href: '#lab',
        labTab: 'gundam',
      },
      {
        id: 'sec-playground',
        group: 'section',
        title: `${t.playground} · Skatepad`,
        subtitle: 'Interactive frozen pond textarea playground',
        keywords: 'playground skatepad christmas text area frozen pond hockey santa igloo',
        href: '#playground',
      },
      {
        id: 'sec-contact',
        group: 'section',
        title: t.contact,
        subtitle: 'GitHub, HRD subdomain, and inquiry form',
        keywords: 'contact email github hr.razeth.com message',
        href: '#contact',
      },
      {
        id: 'sec-login',
        group: 'section',
        title: `${t.login} · razeth.com/login`,
        subtitle: 'Main Razeth sign-in page redirecting to app.razeth.com',
        keywords: 'login sign in auth account razeth.com app.razeth.com workspace',
        href: '/login',
      },
    ];

    const projectItems: SearchEntry[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: 'project',
      title: p.title,
      subtitle: p.domain,
      keywords: `${p.title} ${p.domain} ${p.description} ${p.stack.join(' ')}`,
      href: '#projects',
      projectId: p.id,
    }));

    const expertiseItems: SearchEntry[] = EXPERTISE_DOMAINS.map((d) => ({
      id: `exp-${d.index}`,
      group: 'expertise',
      title: d.title,
      subtitle: d.capabilities.slice(0, 3).join(' · '),
      keywords: `${d.title} ${d.focus} ${d.capabilities.join(' ')}`,
      href: '#expertise',
    }));

    const principleItems: SearchEntry[] = PHILOSOPHY_PRINCIPLES.map((pr) => ({
      id: `pr-${pr.index}`,
      group: 'principle',
      title: `${pr.index} · ${pr.title}`,
      subtitle: pr.summary,
      keywords: `${pr.title} ${pr.summary}`,
      href: '#about',
    }));

    return [...sections, ...projectItems, ...expertiseItems, ...principleItems];
  }, [t]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchIndex.slice(0, 6);
    return searchIndex
      .filter((item) =>
        `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [query, searchIndex]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setLangOpen(false);
        setSitemapOpen(false);
        setLoginOpen(false);
        setSearchFocused(false);
        searchInputRef.current?.blur();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLangOpen(false);
        setSitemapOpen(false);
        setLoginOpen(false);
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
      }
      if (sitemapRef.current && !sitemapRef.current.contains(target)) {
        setSitemapOpen(false);
      }
      if (loginRef.current && !loginRef.current.contains(target)) {
        setLoginOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const activateResult = (item: SearchEntry) => {
    setSearchFocused(false);
    setMenuOpen(false);
    setQuery('');
    if (item.href === '/login') {
      onOpenLogin();
      return;
    }
    if (item.labTab) {
      onSelectLabTab(item.labTab);
    }
    if (item.projectId) {
      onOpenProject(item.projectId);
    }
    const target = document.querySelector(item.href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeLocaleObj = LOCALE_OPTIONS.find((opt) => opt.code === locale) ?? LOCALE_OPTIONS[0];
  const showResults = searchFocused;

  return (
    <header className="sticky top-0 z-40 w-full neu-nav">
      <div
        ref={pillHostRef}
        onMouseLeave={() => setHoveredNavKey(null)}
        className="header-pill-host relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4"
      >
        <span className="nav-moving-pill hidden lg:block" aria-hidden="true" />

        {/* Zone 1: Original Razeth monogram + plain text RΛZΞTH (default active Home pill) */}
        <a
          href="#home"
          ref={(el) => {
            pillTargetRefs.current.home = el;
          }}
          onMouseEnter={() => setHoveredNavKey('home')}
          onFocus={() => setHoveredNavKey('home')}
          onBlur={() => setHoveredNavKey(null)}
          onClick={() => setActiveNavKey('home')}
          aria-label="RAZETH Home"
          className="relative z-10 inline-flex items-center gap-2.5 text-[var(--ink-primary)] whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full"
        >
          <RazethMark size={28} className="shrink-0" />
          <span className="font-display text-[15px] font-bold tracking-[0.26em]">
            RΛZΞTH
          </span>
        </a>

        {/* Zone 2: Concise single-line nav links + Subdomain Family Sitemap dropdown */}
        <nav
          aria-label="Primary"
          className="relative hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0"
        >
          {navLinks.map((link) => {
            const isHighlighted = targetNavKey === link.key;
            return (
              <a
                key={link.href}
                href={link.href}
                ref={(el) => {
                  pillTargetRefs.current[link.key] = el;
                }}
                onMouseEnter={() => setHoveredNavKey(link.key)}
                onFocus={() => setHoveredNavKey(link.key)}
                onBlur={() => setHoveredNavKey(null)}
                onClick={() => {
                  setActiveNavKey(link.key);
                  setSitemapOpen(false);
                  setLoginOpen(false);
                }}
                className={`relative z-10 px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isHighlighted
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}

          {/* Sitemap (Razeth Subdomain Family dropdown) */}
          <div ref={sitemapRef} className="relative">
            <button
              type="button"
              ref={(el) => {
                pillTargetRefs.current.sitemap = el;
              }}
              onMouseEnter={() => setHoveredNavKey('sitemap')}
              onFocus={() => setHoveredNavKey('sitemap')}
              onBlur={() => setHoveredNavKey(null)}
              onClick={() => {
                setSitemapOpen((prev) => !prev);
                setLoginOpen(false);
                setLangOpen(false);
                setSearchFocused(false);
              }}
              aria-expanded={sitemapOpen}
              aria-haspopup="menu"
              className={`relative z-10 inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                targetNavKey === 'sitemap' || sitemapOpen
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>{t.sitemap}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-200 ${sitemapOpen ? 'rotate-180' : ''}`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            {sitemapOpen && (
              <div
                role="menu"
                aria-label={t.sitemapTitle}
                className="absolute right-0 mt-3 w-[336px] rounded-2xl neu-surface p-2.5 z-50"
              >
                <div className="px-2.5 pt-1.5 pb-2.5 border-b border-[var(--border-hairline)]">
                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent-main)]">
                    {BRAND.domain}
                  </p>
                  <p className="font-display text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
                    {t.sitemapTitle}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {t.sitemapSubtitle}
                  </p>
                </div>

                <ul className="py-1.5 space-y-1">
                  {SUBDOMAIN_FAMILY.map((site) => (
                    <li key={site.id}>
                      <a
                        href={site.href}
                        role="menuitem"
                        target={site.external ? '_blank' : undefined}
                        rel={site.external ? 'noopener noreferrer' : undefined}
                        onClick={() => {
                          setSitemapOpen(false);
                          if (site.isCurrent) setActiveNavKey('home');
                        }}
                        className={`group flex items-start justify-between gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          site.isCurrent
                            ? 'neu-inset-sm text-[var(--ink-primary)]'
                            : 'hover:bg-[var(--surface-subtle)]/65 text-[var(--ink-secondary)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                site.isCurrent || site.badge === 'Live'
                                  ? 'bg-[var(--accent-main)] shadow-[0_0_8px_var(--accent-main)]'
                                  : 'bg-[var(--ink-muted)]/50'
                              }`}
                              aria-hidden="true"
                            />
                            <p className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                              {site.name}
                            </p>
                          </div>
                          <p className="font-mono text-[10.5px] text-[var(--accent-main)] truncate mt-0.5 pl-3.5">
                            {site.host}
                          </p>
                          <p className="text-[11px] text-[var(--ink-muted)] leading-snug mt-0.5 pl-3.5">
                            {site.description}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-muted)] group-hover:text-[var(--accent-main)] shrink-0 mt-0.5 transition-colors">
                          {site.isCurrent ? t.currentSite : site.badge}
                          {site.external && (
                            <ArrowUpRight className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                          )}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Search bar + Language switcher + Theme toggle + Login menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop / Tablet neumorphic search bar */}
          <div ref={searchRef} className="relative hidden md:block w-36 xl:w-44 2xl:w-52">
            <label htmlFor="nav-search" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <div className="flex items-center gap-2 h-10 px-3 rounded-xl neu-inset-sm transition-shadow">
              <Search
                className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="nav-search"
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (!results.length) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev + 1) % results.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    activateResult(results[activeIndex]);
                  }
                }}
                placeholder={t.searchPlaceholder}
                autoComplete="off"
                className="w-full min-w-0 bg-transparent text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            {showResults && (
              <div
                role="listbox"
                aria-label="Search results"
                className="absolute right-0 mt-2.5 w-80 rounded-2xl neu-surface p-2 z-50"
              >
                {results.length > 0 ? (
                  <ul className="space-y-1 max-h-80 overflow-y-auto">
                    {results.map((item, idx) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={idx === activeIndex}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => activateResult(item)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-3 transition-all cursor-pointer ${
                            idx === activeIndex
                              ? 'neu-inset-sm text-[var(--ink-primary)]'
                              : 'hover:bg-[var(--surface-subtle)]/50 text-[var(--ink-secondary)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--accent-main)] shrink-0 mt-0.5">
                            {t.searchGroups[item.group]}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-4 text-xs text-[var(--ink-muted)] text-center">
                    {t.searchEmpty}
                  </p>
                )}
                {!query && (
                  <p className="mt-1.5 pt-1.5 border-t border-[var(--border-hairline)] px-3 pb-1 text-[10px] text-[var(--ink-muted)]">
                    {t.searchHint}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Language switcher dropdown */}
          <div ref={langRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setLangOpen((prev) => !prev);
                setSitemapOpen(false);
                setLoginOpen(false);
                setSearchFocused(false);
              }}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              aria-label={t.languageLabel}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-2.5 rounded-xl neu-btn text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="font-mono text-[11px]">{activeLocaleObj.short}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-150 ${langOpen ? 'rotate-180' : ''}`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label={t.languageLabel}
                className="absolute right-0 mt-2.5 w-36 rounded-2xl neu-surface p-1.5 z-50 space-y-1"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const selected = opt.code === locale;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChangeLocale(opt.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                        selected
                          ? 'neu-inset-sm font-semibold text-[var(--accent-main)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]/50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[10px] opacity-75">{opt.short}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theme toggle button */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.themeToLight : t.themeToDark}
            title={isDark ? t.themeToLight : t.themeToDark}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-2.5 rounded-xl neu-btn text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            )}
            <span className="hidden 2xl:inline">{isDark ? t.themeLabelDark : t.themeLabelLight}</span>
          </button>

          {/* Login portal menu dropdown */}
          <div ref={loginRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setLoginOpen((prev) => !prev);
                setSitemapOpen(false);
                setLangOpen(false);
                setSearchFocused(false);
              }}
              aria-expanded={loginOpen}
              aria-haspopup="menu"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl neu-btn text-[var(--ink-primary)] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border border-[var(--accent-main)]/25 hover:border-[var(--accent-main)]/55 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{t.login}</span>
              <ChevronDown
                className={`w-3 h-3 text-[var(--ink-muted)] transition-transform duration-150 ${loginOpen ? 'rotate-180' : ''}`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            {loginOpen && (
              <div
                role="menu"
                aria-label={t.loginTitle}
                className="absolute right-0 mt-2.5 w-72 rounded-2xl neu-surface p-2.5 z-50"
              >
                <div className="px-2.5 pt-1.5 pb-2.5 border-b border-[var(--border-hairline)]">
                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent-main)]">
                    RΛZΞTH · AUTH
                  </p>
                  <p className="font-display text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
                    {t.loginTitle}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {t.loginSubtitle}
                  </p>
                </div>

                <ul className="py-1.5 space-y-1">
                  {LOGIN_PORTALS.map((portal) => (
                    <li key={portal.id}>
                      {portal.internalRoute ? (
                        <a
                          href={portal.href}
                          role="menuitem"
                          onClick={(e) => {
                            e.preventDefault();
                            setLoginOpen(false);
                            onOpenLogin();
                          }}
                          className="group flex items-start justify-between gap-2.5 px-3 py-2.5 rounded-xl neu-inset-sm hover:opacity-95 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-main)] transition-colors truncate">
                              {portal.title}
                            </p>
                            <p className="font-mono text-[10.5px] text-[var(--accent-main)] truncate mt-0.5">
                              {portal.host}
                            </p>
                            <p className="text-[11px] text-[var(--ink-muted)] leading-snug mt-0.5">
                              {portal.description}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-[var(--accent-main)] shrink-0 mt-0.5">
                            {portal.badge}
                          </span>
                        </a>
                      ) : (
                        <a
                          href={portal.href}
                          role="menuitem"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setLoginOpen(false)}
                          className="group flex items-start justify-between gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--surface-subtle)]/65 transition-all"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-main)] transition-colors truncate">
                              {portal.title}
                            </p>
                            <p className="font-mono text-[10.5px] text-[var(--ink-muted)] truncate mt-0.5">
                              {portal.host}
                            </p>
                            <p className="text-[11px] text-[var(--ink-muted)] leading-snug mt-0.5">
                              {portal.description}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-[var(--accent-main)] shrink-0 mt-0.5">
                            {portal.badge}
                            <ArrowUpRight className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                          </span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl neu-btn text-[var(--ink-primary)] shrink-0 cursor-pointer"
          >
            {menuOpen ? (
              <X className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer with search, links, and language switcher */}
      {menuOpen && (
        <div
          id="mobile-nav"
          className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--surface-base)] px-5 py-4 space-y-4"
        >
          <div className="space-y-2 md:hidden">
            <div className="flex items-center gap-2 h-11 px-3.5 rounded-xl neu-inset-sm">
              <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
            </div>
            {query.trim().length > 0 && (
              <div className="rounded-2xl neu-surface-sm p-2 space-y-1">
                {results.length > 0 ? (
                  results.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => activateResult(item)}
                      className="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]/50 cursor-pointer"
                    >
                      <span className="truncate font-medium">{item.title}</span>
                      <span className="font-mono text-[10px] text-[var(--accent-main)] shrink-0">
                        {t.searchGroups[item.group]}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-2 text-xs text-[var(--ink-muted)]">{t.searchEmpty}</p>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]/40 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Mobile Sitemap (Subdomain Family) */}
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            <p className="px-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent-main)]">
              {t.sitemapTitle}
            </p>
            <div className="grid gap-1.5">
              {SUBDOMAIN_FAMILY.map((site) => (
                <a
                  key={site.id}
                  href={site.href}
                  target={site.external ? '_blank' : undefined}
                  rel={site.external ? 'noopener noreferrer' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs transition-colors ${
                    site.isCurrent
                      ? 'neu-inset-sm text-[var(--ink-primary)]'
                      : 'hover:bg-[var(--surface-subtle)]/40 text-[var(--ink-secondary)]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--ink-primary)] truncate">{site.name}</p>
                    <p className="font-mono text-[10.5px] text-[var(--accent-main)] truncate">
                      {site.host}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-muted)] shrink-0">
                    {site.isCurrent ? t.currentSite : site.badge}
                    {site.external && <ArrowUpRight className="w-3 h-3" strokeWidth={2} aria-hidden="true" />}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Mobile Login Portals */}
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            <p className="px-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--accent-main)]">
              {t.loginTitle}
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {LOGIN_PORTALS.map((portal) =>
                portal.internalRoute ? (
                  <a
                    key={portal.id}
                    href={portal.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                      onOpenLogin();
                    }}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl neu-accent-btn text-xs font-semibold text-white"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <LogIn className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span className="truncate">{portal.title}</span>
                    </span>
                    <span className="font-mono text-[10px] opacity-90 shrink-0">{portal.badge}</span>
                  </a>
                ) : (
                  <a
                    key={portal.id}
                    href={portal.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl neu-btn text-xs font-medium text-[var(--ink-primary)]"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <LogIn className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span className="truncate">{portal.title}</span>
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-[var(--ink-muted)] shrink-0" strokeWidth={2} aria-hidden="true" />
                  </a>
                )
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center gap-2 sm:hidden">
            {LOCALE_OPTIONS.map((opt) => {
              const selected = opt.code === locale;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    onChangeLocale(opt.code);
                    setMenuOpen(false);
                  }}
                  className={`flex-1 min-h-[40px] rounded-xl text-xs font-medium cursor-pointer transition-all ${
                    selected
                      ? 'neu-inset-sm text-[var(--accent-main)] font-semibold'
                      : 'neu-btn text-[var(--ink-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
