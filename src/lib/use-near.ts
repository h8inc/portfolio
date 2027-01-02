import { useEffect, useState, type RefObject } from 'react';

/**
 * The box an element scrolls in. Pages like /tide scroll inside a layer of their own, where a margin around the window does nothing.
 * Home scrolls with the window. The body looks like a box there, but it moves along with the page, so it doesn't count.
 */
export const scrollerOf = (el: HTMLElement) => {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
    if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
  return null;
};

/** True once the element is less than `margin` pixels away from the screen, and from then on. */
export function useNear(ref: RefObject<HTMLElement | null>, margin = 500) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      entries => entries.some(e => e.isIntersecting) && setNear(true),
      { root: scrollerOf(el), rootMargin: `${margin}px 0px` }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
