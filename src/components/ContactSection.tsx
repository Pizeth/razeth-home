import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { BRAND } from '../data/razethData';
import type { Translations } from '../data/translations';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ContactSectionProps {
  t: Translations['contact'];
}

export function ContactSection({ t }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = t.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = t.errEmail;
    }
    if (message.trim().length < 10) {
      next.message = t.errMessage;
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.emailPlaceholder);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact" className="w-full py-24 lg:py-28 bg-[var(--surface-base)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
                {t.eyebrow}
              </p>
              <h2 className="font-display text-3xl lg:text-[42px] font-bold leading-[1.08] text-[var(--ink-primary)]">
                {t.headline}
              </h2>
              <p className="text-sm lg:text-[15px] leading-relaxed text-[var(--ink-secondary)] max-w-[44ch]">
                {t.subcopy}
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={BRAND.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl neu-card flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">{t.github}</p>
                  <p className="text-sm font-medium text-[var(--ink-primary)] mt-0.5">
                    github.com/{BRAND.githubHandle}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[var(--accent-main)] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              </a>

              <a
                href={BRAND.hrdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl neu-card flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {t.hrdSubdomain}
                  </p>
                  <p className="font-mono text-sm text-[var(--ink-primary)] mt-0.5">
                    {BRAND.hrdLabel}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[var(--accent-main)] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              </a>

              <div className="p-5 rounded-2xl neu-surface-sm flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {t.email} {BRAND.isEmailPlaceholder ? t.placeholderTag : ''}
                  </p>
                  <p className="font-mono text-sm text-[var(--ink-primary)] mt-0.5">
                    {BRAND.emailPlaceholder}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl neu-btn text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-main)]" strokeWidth={2} aria-hidden="true" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl neu-surface p-7 sm:p-9">
            {submitted ? (
              <div className="py-8 space-y-5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl neu-inset-sm text-[var(--accent-main)]">
                  <Check className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                    {t.successTitlePrefix} {name.trim()}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)] max-w-[52ch]">
                    {t.successBody}{' '}
                    <span className="font-mono text-[var(--ink-primary)]">{BRAND.domain}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setEmail('');
                    setMessage('');
                    setSubmitted(false);
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-xl neu-btn text-sm font-medium text-[var(--ink-primary)] cursor-pointer"
                >
                  {t.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="rz-name" className="block text-xs font-medium text-[var(--ink-secondary)]">
                      {t.nameLabel}
                    </label>
                    <input
                      id="rz-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder={t.namePlaceholder}
                      aria-invalid={Boolean(errors.name)}
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                    />
                    {errors.name && (
                      <p className="text-xs text-[var(--accent-main)]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="rz-email" className="block text-xs font-medium text-[var(--ink-secondary)]">
                      {t.emailLabel}
                    </label>
                    <input
                      id="rz-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder={t.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                    />
                    {errors.email && (
                      <p className="text-xs text-[var(--accent-main)]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="rz-message" className="block text-xs font-medium text-[var(--ink-secondary)]">
                    {t.messageLabel}
                  </label>
                  <textarea
                    id="rz-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder={t.messagePlaceholder}
                    aria-invalid={Boolean(errors.message)}
                    className="w-full px-4 py-3 rounded-xl neu-inset-sm text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)] resize-y"
                  />
                  {errors.message && (
                    <p className="text-xs text-[var(--accent-main)]" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {t.noteConfig}
                  </p>
                  <button
                    type="submit"
                    className="min-h-[48px] px-7 py-2.5 rounded-2xl neu-accent-btn text-white text-sm font-medium whitespace-nowrap cursor-pointer"
                  >
                    {t.send}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
