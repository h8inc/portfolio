/**
 * Turns something over like a card: a quarter turn, `swap` puts the other side up, then the rest of the turn.
 * People who asked for less motion get the other side at once. Returns a way to stop before the swap.
 */
export function turnOver(el: HTMLElement, swap: () => void, delay = 0) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Seen from far enough away that the near edge doesn't grow out of its card
  const turn = (degrees: number) => `perspective(${el.offsetHeight * 3}px) rotateY(${degrees}deg)`;
  const away = el.animate(
    { transform: [turn(0), turn(90)] },
    { duration: still ? 0 : 170, delay: still ? 0 : delay, easing: 'ease-in', fill: 'forwards' }
  );
  away.onfinish = () => {
    swap();
    if (!still)
      el.animate(
        { transform: [turn(-90), turn(0)] },
        { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
      );
    away.cancel();
  };
  return () => away.cancel();
}
