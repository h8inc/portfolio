import { useEffect, type RefObject } from 'react';
import { scrollerOf } from './use-near';

/**
 * Cards that stop on the screen and let the next one slide over them. CSS does the stopping, with `position: sticky`.
 * This gives each card its height (--h), so one taller than the window stops once you've seen all of it, and how far the
 * next card is over it (--under), so it can step back a little.
 */
export function useStack(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const stack = ref.current;
    if (!stack) return;
    const cards = [...stack.children] as HTMLElement[];
    let frame = 0;
    let byKeyboard = false;

    const covered = (i: number) => {
      const next = cards[i + 1];
      if (!next) return 0;
      const gone = 1 - (next.getBoundingClientRect().top - cards[i].getBoundingClientRect().top) / cards[i].offsetHeight;
      return Math.min(1, Math.max(0, gone));
    };
    const place = () => {
      frame = 0;
      cards.map((_, i) => covered(i)).forEach((u, i) => cards[i].style.setProperty('--under', (u * u * (3 - 2 * u)).toFixed(3)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };

    /** A card under another one counts as visible to the browser, so tabbing to it has to bring it back out */
    const bringOut = (target: Element | null) => {
      const i = cards.findIndex(c => c.contains(target));
      if (i < 0 || covered(i) < 0.03) return;
      const gap = parseFloat(getComputedStyle(stack).rowGap) || 0;
      const before = cards.slice(0, i).reduce((sum, c) => sum + c.offsetHeight + gap, 0);
      const top = stack.getBoundingClientRect().top + before - parseFloat(getComputedStyle(cards[i]).top);
      (scrollerOf(stack) ?? window).scrollBy({ top, behavior: 'instant' });
    };
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.matches(':focus-visible')) bringOut(e.target);
    };
    // Focus moving into a live screen only shows as the window losing it
    const onBlur = () => byKeyboard && window.setTimeout(() => bringOut(document.activeElement));
    const onKey = (e: KeyboardEvent) => (byKeyboard = e.key === 'Tab');
    const onPress = () => (byKeyboard = false);

    const sizes = new ResizeObserver(() => {
      cards.forEach(c => c.style.setProperty('--h', `${c.offsetHeight}px`));
      onScroll();
    });
    cards.forEach((c, i) => {
      c.style.setProperty('--i', `${i}`);
      sizes.observe(c);
    });
    // Caught on the way down, because pages like /tide scroll inside a layer of their own
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPress, true);
    window.addEventListener('blur', onBlur);
    stack.addEventListener('focusin', onFocus);
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('scroll', onScroll, { capture: true });
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPress, true);
      window.removeEventListener('blur', onBlur);
      stack.removeEventListener('focusin', onFocus);
    };
  }, [ref]);
}
