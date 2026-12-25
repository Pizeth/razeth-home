import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { RazethMark } from './RazethMark';

const INTERRUPT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

const SCROLL_DURATION_MS = 1600;
const SHOW_THRESHOLD_PX = 100;

function useSmoothScrollToTop() {
  const [isScrolling, setIsScrolling] = useState(false);
  const rafRef = useRef<number | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const scrollToTop = useCallback(() => {
    if (rafRef.current !== null) return;
    const startY = window.scrollY;
    if (startY <= 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    setIsScrolling(true);
    const startTime = performance.now();

    const finish = () => {
      cancel();
      setIsScrolling(false);
    };

    const onInterrupt = (e: Event) => {
      if (e instanceof KeyboardEvent && !INTERRUPT_KEYS.has(e.key)) return;
      finish();
    };

    window.addEventListener('wheel', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    window.addEventListener('keydown', onInterrupt);
    cleanupRef.current = () => {
      window.removeEventListener('wheel', onInterrupt);
      window.removeEventListener('touchstart', onInterrupt);
      window.removeEventListener('keydown', onInterrupt);
    };

    const step = (now: number) => {
      const t = Math.min(Math.max((now - startTime) / SCROLL_DURATION_MS, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: startY * (1 - eased), behavior: 'instant' });
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        finish();
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [cancel]);

  return { isScrolling, scrollToTop };
}

export function BackToTop() {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [pastThreshold, setPastThreshold] = useState(false);
  const [atScrolled, setAtScrolled] = useState(false);
  const { isScrolling, scrollToTop } = useSmoothScrollToTop();

  useEffect(() => {
    let rafId: number | undefined;

    const update = () => {
      rafId = undefined;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const progress = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
      buttonRef.current?.style.setProperty('--BackToTop-progress', String(progress));
      setPastThreshold(window.scrollY > SHOW_THRESHOLD_PX);
      setAtScrolled(window.scrollY > 0);
    };

    const schedule = () => {
      rafId ??= window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(document.documentElement);
    resizeObserver?.observe(document.body);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resizeObserver?.disconnect();
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const visible = pastThreshold || isScrolling;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={scrollToTop}
      data-visible={visible ? 'true' : 'false'}
      aria-label="Scroll back to top"
      aria-busy={isScrolling}
      tabIndex={visible ? 0 : -1}
      title="Back to top"
      className="razeth-btt inline-flex items-center justify-center cursor-pointer"
    >
      <span className="razeth-btt-track" aria-hidden="true" />
      <span className="razeth-btt-ring" aria-hidden="true" />
      {isScrolling ? (
        <ArrowUp className="w-[18px] h-[18px] animate-btt-lift" strokeWidth={2.4} />
      ) : atScrolled ? (
        <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.2} />
      ) : (
        <RazethMark size={22} showCircle={false} />
      )}
    </button>
  );
}
