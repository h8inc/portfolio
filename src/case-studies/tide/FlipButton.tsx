import { FlipHorizontal2 } from 'lucide-react';

/** Turns the screens over, between the concept and what Tide shipped. */
export function FlipButton({ flipped, onFlip }: { flipped: boolean; onFlip: () => void }) {
  return (
    <button type="button" className="tide-flip" onClick={onFlip}>
      <FlipHorizontal2 className="h-5 w-5" aria-hidden="true" />
      {flipped ? 'Flip back to today' : 'Flip to what shipped'}
    </button>
  );
}
