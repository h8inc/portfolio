import { useEffect, useRef, useState } from 'react';
import { useNear } from '../../lib/use-near';

/** How long the glass takes to cross a screen by itself, in milliseconds */
const PASS = 2600;
const soft = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
  screen: string;
  /** What each version says, for people who can't see it */
  alt: string;
  shippedAlt: string;
  /** The version that shipped is on top, and today's is under the glass */
  flipped: boolean;
  /** Its place in the row, so the screens turn over one after the other */
  place: number;
  showsHow: boolean;
};

/**
 * One screen as I'd do it today, with a round glass that shows the same spot as it shipped. The glass follows the mouse.
 * Where there's no mouse it crosses each screen once, when that screen comes into view. With a mouse only the screen with
 * `showsHow` does that. People who asked for less motion get the glass under the mouse and nothing by itself.
 */
export function ShippedGlass({ screen, alt, shippedAlt, flipped, place, showsHow }: Props) {
  const glass = useRef<HTMLSpanElement>(null);
  // Browsers don't lazy-load a picture that is clipped away, so the old screen comes in with its card
  const near = useNear(glass);
  const [shippedOnTop, setShippedOnTop] = useState(flipped);

  // The phone turns over: a quarter turn, the other version goes on top, and the rest of the turn
  useEffect(() => {
    const el = glass.current;
    if (!el || flipped === shippedOnTop) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const away = el.animate(
      { transform: ['perspective(1000px) rotateY(0deg)', 'perspective(1000px) rotateY(90deg)'] },
      { duration: still ? 0 : 170, delay: still ? 0 : place * 55, easing: 'ease-in', fill: 'forwards' }
    );
    away.onfinish = () => {
      setShippedOnTop(flipped);
      if (!still)
        el.animate(
          { transform: ['perspective(1000px) rotateY(-90deg)', 'perspective(1000px) rotateY(0deg)'] },
          { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
        );
      away.cancel();
    };
    return () => away.cancel();
  }, [flipped, shippedOnTop, place]);

  useEffect(() => {
    const el = glass.current;
    const card = el?.closest('li');
    if (!near || !el || !card) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = window.matchMedia('(hover: hover)').matches;

    let at = [0.5, 0.2];
    let open = 0;
    let pointer: number[] | null = null;
    let passSince = 0;
    let last = 0;
    let frame = 0;
    let timer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const t = passSince ? Math.max(0, now - passSince) / PASS : 1;
      if (t >= 1) passSince = 0;
      const to = pointer ?? (passSince ? [mix(0.28, 0.7, soft(t)), mix(0.13, 0.36, soft(t))] : null);
      // It opens where it's needed instead of flying in from where it was last
      if (to && open < 0.02) at = to;
      const ease = (seconds: number) => (still ? 1 : 1 - Math.exp(-dt / seconds));
      if (to) at = at.map((v, i) => mix(v, to[i], ease(0.07)));
      open = mix(open, to ? 1 : 0, ease(0.09));
      if (!to && open < 0.005) open = 0;
      el.style.setProperty('--x', `${(at[0] * 100).toFixed(2)}%`);
      el.style.setProperty('--y', `${(at[1] * 100).toFixed(2)}%`);
      el.style.setProperty('--open', open.toFixed(3));
      const settled = to ? pointer && open > 0.999 && Math.hypot(at[0] - to[0], at[1] - to[1]) < 0.0005 : open === 0;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const p = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      pointer = p.every(v => v >= 0 && v <= 1) ? p : null;
      if (pointer) passSince = 0;
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);

    const passes = !still && (!mouse || showsHow);
    const seen = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = window.setTimeout(async () => {
          await el.querySelector<HTMLImageElement>('img + img')?.decode().catch(() => {});
          if (pointer || !el.isConnected) return;
          seen.disconnect();
          passSince = performance.now();
          wake();
        }, 350);
      },
      { threshold: 0.75 }
    );
    if (passes) seen.observe(card);

    return () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      seen.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [near, showsHow]);

  const today = (
    <img
      key="today"
      src={`/tide-today/questions/${screen}.webp`}
      alt={shippedOnTop ? '' : alt}
      width={786}
      height={1704}
      loading={near ? 'eager' : 'lazy'}
    />
  );
  const shipped = (near || shippedOnTop) && (
    <img key="shipped" src={`/tide-today/questions/${screen}-shipped.webp`} alt={shippedOnTop ? shippedAlt : ''} width={786} height={1704} />
  );
  return (
    <span ref={glass} className="shipped-glass">
      {shippedOnTop ? [shipped, today] : [today, shipped]}
      <span aria-hidden="true" />
    </span>
  );
}
