import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { BRAND, LOGIN_PORTALS } from '../data/razethData';
import { LOCALE_OPTIONS, type Locale, type Translations } from '../data/translations';
import { RazethMark } from './RazethMark';
import { RazethWordmark } from './RazethWordmark';

type AuthMode = 'loading' | 'setup_required' | 'env' | 'claimed' | 'upstream';

interface LoginPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  t: Translations['loginPage'];
  navT: Translations['nav'];
  onBackHome: () => void;
}

const APP_REDIRECT_ORIGIN = BRAND.appUrl;

/**
 * Client-side defense-in-depth mirror of the server redirect allowlist:
 * permits only https://app.razeth.com (same origin).
 */
function resolveSafeAppRedirect(candidate: string | null | undefined): string {
  if (!candidate || !candidate.trim()) return APP_REDIRECT_ORIGIN;
  const trimmed = candidate.trim();
  if (trimmed.startsWith('//') || /[\r\n\0]/.test(trimmed)) return APP_REDIRECT_ORIGIN;
  try {
    const parsed = new URL(trimmed, APP_REDIRECT_ORIGIN);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'app.razeth.com') {
      return APP_REDIRECT_ORIGIN;
    }
    return parsed.toString();
  } catch {
    return APP_REDIRECT_ORIGIN;
  }
}

export function LoginPage({
  isDark,
  onToggleTheme,
  locale,
  onChangeLocale,
  t,
  navT,
  onBackHome,
}: LoginPageProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bearer session token stays strictly in React memory (never localStorage/sessionStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [authenticatedEmail, setAuthenticatedEmail] = useState<string | null>(null);
  const [redirectTarget, setRedirectTarget] = useState<string>(APP_REDIRECT_ORIGIN);
  const [redirectCancelled, setRedirectCancelled] = useState(false);
  const [countdown, setCountdown] = useState(2);

  const redirectTimerRef = useRef<number | null>(null);

  const requestedNext = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('next');
    } catch {
      return null;
    }
  }, []);

  const externalPortals = useMemo(
    () => LOGIN_PORTALS.filter((p) => !p.internalRoute),
    []
  );

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('status failed'))))
      .then((data: { mode?: AuthMode; redirectUrl?: string }) => {
        if (!active) return;
        const mode = data.mode ?? 'env';
        setAuthMode(mode);
        setRedirectTarget(resolveSafeAppRedirect(requestedNext ?? data.redirectUrl));
      })
      .catch(() => {
        if (!active) return;
        setAuthMode('env');
        setRedirectTarget(resolveSafeAppRedirect(requestedNext));
      });

    return () => {
      active = false;
    };
  }, [requestedNext]);

  // Automatic post-authentication redirect to https://app.razeth.com
  useEffect(() => {
    if (!authenticatedEmail || redirectCancelled) return;
    const safeUrl = resolveSafeAppRedirect(redirectTarget);

    if (countdown <= 0) {
      window.location.assign(safeUrl);
      return;
    }

    redirectTimerRef.current = window.setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 800);

    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, [authenticatedEmail, redirectCancelled, countdown, redirectTarget]);

  const isSetupMode = authMode === 'setup_required';

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      setErrorMessage(t.errEmail);
      return;
    }
    if (password.length < 8) {
      setErrorMessage(t.errPasswordLength);
      return;
    }
    if (isSetupMode && password !== confirmPassword) {
      setErrorMessage(t.errPasswordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/auth/bootstrap' : '/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
          next: requestedNext ?? undefined,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        setupRequired?: boolean;
        token?: string;
        user?: { email?: string };
        redirectUrl?: string;
      };

      if (!response.ok || !payload.ok) {
        if (payload.setupRequired) {
          setAuthMode('setup_required');
        }
        setErrorMessage(payload.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      const verifiedEmail = payload.user?.email || normalizedEmail;
      const safeDestination = resolveSafeAppRedirect(payload.redirectUrl);

      setPassword('');
      setConfirmPassword('');
      setSessionToken(payload.token ?? null);
      setAuthenticatedEmail(verifiedEmail);
      setRedirectTarget(safeDestination);
      setRedirectCancelled(false);
      setCountdown(2);
    } catch {
      setErrorMessage('Unable to reach the authentication server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAndSignOut = async () => {
    setRedirectCancelled(true);
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
    const tokenToRevoke = sessionToken;
    setSessionToken(null);
    setAuthenticatedEmail(null);
    if (tokenToRevoke) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Ignore network errors on logout cleanup
      }
    }
    if (authMode === 'setup_required') {
      setAuthMode('claimed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)] relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 arch-grid opacity-[0.26]"
        aria-hidden="true"
      />

      {/* Top minimal utility header */}
      <header className="relative z-10 w-full neu-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2.5 h-10 px-3.5 rounded-xl neu-btn text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-main)]" strokeWidth={2} aria-hidden="true" />
            <span>{t.backHome}</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Compact locale cycle / buttons */}
            <div
              role="group"
              aria-label={navT.languageLabel}
              className="hidden sm:inline-flex items-center gap-1 p-1 rounded-xl neu-inset-sm"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent-main)] ml-1.5 mr-0.5" strokeWidth={1.85} aria-hidden="true" />
              {LOCALE_OPTIONS.map((opt) => {
                const selected = opt.code === locale;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLocale(opt.code)}
                    aria-pressed={selected}
                    className={`px-2 py-1 rounded-lg font-mono text-[10.5px] transition-all cursor-pointer ${
                      selected
                        ? 'neu-surface-sm text-[var(--accent-main)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? navT.themeToLight : navT.themeToDark}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl neu-btn text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Login Gateway */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 5 cols: Brand Anchor & Redirect Context */}
          <div className="lg:col-span-5 space-y-7">
            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl neu-surface-sm">
              <RazethMark size={26} className="shrink-0" />
              <RazethWordmark height={18} className="block" />
              <span className="font-mono text-xs text-[var(--accent-main)]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs tracking-[0.1em] text-[var(--ink-muted)]">
                login
              </span>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
                {t.eyebrow}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold leading-[1.1] text-[var(--ink-primary)]">
                {t.headline}
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {t.subcopy}
              </p>
            </div>

            {/* Post-auth Destination Route Indicator */}
            <div className="rounded-2xl neu-inset-sm p-4 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                {t.routeLabel}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="text-[var(--ink-secondary)]">razeth.com/login</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--accent-main)] shadow-[0_0_8px_var(--accent-main)]"
                    aria-hidden="true"
                  />
                  {BRAND.appLabel}
                </span>
              </div>
            </div>

            {/* Sibling Subdomain Portals */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                {t.otherPortals}
              </p>
              <div className="grid gap-2">
                {externalPortals.map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 px-4 py-3 rounded-xl neu-card"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-main)] transition-colors truncate">
                        {portal.title}
                      </p>
                      <p className="font-mono text-[10.5px] text-[var(--ink-muted)] truncate mt-0.5">
                        {portal.host}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right 7 cols: Neumorphic Sign-In / Authenticated Redirect Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl neu-surface p-7 sm:p-10 space-y-6">
              {authenticatedEmail ? (
                <div className="py-4 space-y-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl neu-inset-sm text-[var(--accent-main)]">
                    <Check className="w-6 h-6" strokeWidth={2.2} aria-hidden="true" />
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--accent-main)]">
                      {t.redirectingTitle}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
                      {authenticatedEmail}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                      {redirectCancelled
                        ? `Session active. Continue manually to ${BRAND.appLabel} whenever ready.`
                        : `${t.redirectingBody} (${Math.max(countdown, 0)}s)`}
                    </p>
                  </div>

                  <div className="rounded-2xl neu-inset-sm px-4 py-3 flex items-center justify-between gap-3 font-mono text-xs">
                    <span className="text-[var(--ink-muted)] truncate">{redirectTarget}</span>
                    <ShieldCheck
                      className="w-4 h-4 text-[var(--accent-main)] shrink-0"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={redirectTarget}
                      target="_top"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-2xl neu-accent-btn text-white text-sm font-medium"
                    >
                      <span>{t.continueNow}</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCancelAndSignOut}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl neu-btn text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                      <span>{t.signOutStay}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 pb-4 border-b border-[var(--border-hairline)]">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                        {isSetupMode ? t.setupTitle : t.signInTitle}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[var(--accent-main)]">
                        <Lock className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>HTTPS</span>
                      </span>
                    </div>
                    <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                      {isSetupMode ? t.setupSubtitle : t.signInSubtitle}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="razeth-login-email"
                        className="block text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        {t.emailLabel}
                      </label>
                      <div className="relative flex items-center">
                        <Mail
                          className="w-4 h-4 text-[var(--ink-muted)] absolute left-4 pointer-events-none"
                          strokeWidth={1.85}
                          aria-hidden="true"
                        />
                        <input
                          id="razeth-login-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          placeholder={t.emailPlaceholder}
                          className="w-full min-h-[50px] pl-11 pr-4 py-2.5 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="razeth-login-password"
                        className="block text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        {t.passwordLabel}
                      </label>
                      <div className="relative flex items-center">
                        <Lock
                          className="w-4 h-4 text-[var(--ink-muted)] absolute left-4 pointer-events-none"
                          strokeWidth={1.85}
                          aria-hidden="true"
                        />
                        <input
                          id="razeth-login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          placeholder={t.passwordPlaceholder}
                          className="w-full min-h-[50px] pl-11 pr-12 py-2.5 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isSetupMode && (
                      <div className="space-y-2">
                        <label
                          htmlFor="razeth-login-confirm"
                          className="block text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          {t.confirmPasswordLabel}
                        </label>
                        <div className="relative flex items-center">
                          <Lock
                            className="w-4 h-4 text-[var(--ink-muted)] absolute left-4 pointer-events-none"
                            strokeWidth={1.85}
                            aria-hidden="true"
                          />
                          <input
                            id="razeth-login-confirm"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (errorMessage) setErrorMessage(null);
                            }}
                            placeholder={t.confirmPasswordPlaceholder}
                            className="w-full min-h-[50px] pl-11 pr-4 py-2.5 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                          />
                        </div>
                      </div>
                    )}

                    {errorMessage && (
                      <div
                        role="alert"
                        className="rounded-xl neu-inset-sm px-4 py-3 text-xs font-medium text-[var(--accent-main)]"
                      >
                        {errorMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || authMode === 'loading'}
                      className="w-full min-h-[50px] px-6 py-3 rounded-2xl neu-accent-btn text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span>
                        {submitting
                          ? isSetupMode
                            ? t.settingUp
                            : t.signingIn
                          : isSetupMode
                            ? t.setupButton
                            : t.signInButton}
                      </span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
