import { useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { Translations } from '../data/translations';
import { PromptComposer } from './skatepad/PromptComposer';
import { TrickLabPanel } from './skatepad/TrickLabPanel';
import { CustomizePanel } from './skatepad/CustomizePanel';
import { HistoryPanel } from './skatepad/HistoryPanel';
import {
  DEFAULT_LAKE_SETTINGS,
  type ActivityCommand,
  type ActivityTriggerType,
  type LakeSettings,
  type NavTab,
  type PromptEntry,
} from './skatepad/types';
import { iceAudio } from './skatepad/utils/skateAudio';

const SKATEPAD_REPO_URL = 'https://github.com/Pizeth/Christmas-Text-Area';

const QUICK_STARTERS = [
  'Draft a winter release note…',
  'Sketch an architecture idea…',
  'Write a calm end-of-year reflection…',
  'Outline next sprint priorities…',
];

interface PlaygroundSectionProps {
  isDark: boolean;
  onToggleTheme: () => void;
  t: Translations['playground'];
}

export function PlaygroundSection({ isDark, onToggleTheme, t }: PlaygroundSectionProps) {
  const [activeTab, setActiveTab] = useState<NavTab>('prompt');
  const [draft, setDraft] = useState('');
  const [settings, setSettings] = useState<LakeSettings>(DEFAULT_LAKE_SETTINGS);
  const [activityCommand, setActivityCommand] = useState<ActivityCommand | null>(null);
  const [celebrateTick, setCelebrateTick] = useState(0);
  const [lastMoment, setLastMoment] = useState<string | null>(null);
  const [history, setHistory] = useState<PromptEntry[]>([]);
  const [threadCleared, setThreadCleared] = useState(false);

  const updateSettings = (patch: Partial<LakeSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const triggerActivity = (action: ActivityTriggerType) => {
    if (settings.soundEnabled) {
      iceAudio.unlock();
    }
    setActivityCommand({ id: Date.now() + Math.random(), action });
  };

  const handleSubmitPrompt = (attachments: string[]) => {
    const trimmed = draft.trim();
    if (!trimmed && attachments.length === 0) return;
    if (settings.soundEnabled) {
      iceAudio.unlock();
      iceAudio.playSendChime();
    }
    const newEntry: PromptEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      attachments,
      createdAt: Date.now(),
      moment: lastMoment ?? 'Celebration',
    };
    setHistory((prev) => [newEntry, ...prev].slice(0, 40));
    setDraft('');
    setThreadCleared(false);
    setCelebrateTick((c) => c + 1);
  };

  const handleStarterClick = (starter: string) => {
    setDraft(starter);
    triggerActivity('flurry');
  };

  const handleReusePrompt = (text: string) => {
    setDraft(text);
    setActiveTab('prompt');
  };

  const handleDeleteEntry = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    setThreadCleared(true);
  };

  const visibleThread = threadCleared ? [] : history.slice(0, 3).reverse();

  const tabItems: Array<{ id: NavTab; label: string }> = [
    { id: 'prompt', label: t.tabs.pond },
    { id: 'activities', label: t.tabs.activities },
    { id: 'customize', label: t.tabs.customize },
    { id: 'history', label: t.tabs.history },
  ];

  return (
    <section
      id="playground"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-[42px] font-bold leading-[1.1] text-[var(--ink-primary)]">
              {t.headline}
            </h2>
            <p className="text-sm lg:text-[15px] leading-relaxed text-[var(--ink-muted)]">
              {t.subcopy}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label="Skatepad playground view"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl neu-inset-sm"
            >
              {tabItems.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'history' && history.length > 0 && (
                      <span className="ml-1.5 font-mono text-[10px] text-[var(--accent-main)] tabular-nums">
                        {history.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-3xl neu-surface p-5 sm:p-8 lg:p-10">
          {/* Playground bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl neu-inset-sm flex items-center justify-center text-[var(--accent-main)]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                  Skatepad · Frozen Pond Composer
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {t.hint}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => triggerActivity('slapshot')}
                className="min-h-[36px] px-3.5 rounded-xl neu-accent-btn text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                {t.slapShot}
              </button>
              <a
                href={SKATEPAD_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-xl neu-btn text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
              >
                {t.sourceCode}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="max-w-[960px] mx-auto">
            {activeTab === 'prompt' && visibleThread.length > 0 && (
              <div className="mb-5 space-y-2.5 animate-fade-up">
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] px-1">
                  <span>{t.recentDrafts}</span>
                  <button
                    type="button"
                    onClick={() => setThreadCleared(true)}
                    className="hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                  >
                    {t.hide}
                  </button>
                </div>
                {visibleThread.map((msg) => (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl neu-inset-sm px-4 py-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      <p className="whitespace-pre-wrap break-words">
                        {msg.text || '(Attachments only)'}
                      </p>
                      {msg.attachments.length > 0 && (
                        <div className="mt-1 text-xs text-[var(--ink-muted)]">
                          {msg.attachments.join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <PromptComposer
              value={draft}
              onChange={setDraft}
              onSubmit={handleSubmitPrompt}
              settings={settings}
              onUpdateSettings={updateSettings}
              isDark={isDark}
              onToggleDark={onToggleTheme}
              activityCommand={activityCommand}
              celebrateTick={celebrateTick}
              onMoment={setLastMoment}
              compactControls={activeTab === 'prompt'}
              placeholder={
                activeTab === 'prompt'
                  ? undefined
                  : 'Tap the pond or try activities below…'
              }
            />

            {activeTab === 'prompt' && draft.length === 0 && visibleThread.length === 0 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[var(--ink-muted)]">
                {QUICK_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => handleStarterClick(starter)}
                    className="hover:text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent-main)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'activities' && (
              <TrickLabPanel
                settings={settings}
                onUpdateSettings={updateSettings}
                onTriggerActivity={triggerActivity}
                lastMoment={lastMoment}
              />
            )}

            {activeTab === 'customize' && (
              <CustomizePanel
                settings={settings}
                onUpdateSettings={updateSettings}
                isDark={isDark}
                onToggleDark={onToggleTheme}
              />
            )}

            {activeTab === 'history' && (
              <HistoryPanel
                entries={history}
                onReuse={handleReusePrompt}
                onDelete={handleDeleteEntry}
                onClearAll={handleClearHistory}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
