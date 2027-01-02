import { useEffect, useState, type RefObject } from 'react';

const TOP_ZONE = 80;
const MIN_MOVE = 6;

/**
 * True after scrolling down, false again on scrolling up or near the top.
 * Follows whichever scroller holds the element: the window on Home, the overlay on every other page.
 */
export function useHideOnScroll(ref: RefObject<HTMLElement | null>) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let scroller: Element | null = null;
    let last = 0;

    const onScroll = (e: Event) => {
      const target = e.target === document ? document.scrollingElement : (e.target as Element);
      if (!target || !ref.current || !target.contains(ref.current)) return;
      // Clamped, so the bounce at either end on iOS doesn't count as a change of direction
      const y = Math.max(0, Math.min(target.scrollTop, target.scrollHeight - target.clientHeight));
      if (target !== scroller) {
        scroller = target;
        last = 0;
      }
      if ((target as HTMLElement).dataset.jump) { // the page moved itself, nobody scrolled
        delete (target as HTMLElement).dataset.jump;
        last = y;
      } else if (y < TOP_ZONE) {
        setHidden(false);
        last = y;
      } else if (Math.abs(y - last) >= MIN_MOVE) {
        setHidden(y > last);
        last = y;
      }
    };

    // Scroll events don't bubble, so listen while they travel down
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, [ref]);

  return hidden;
}
