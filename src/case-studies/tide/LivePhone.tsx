import { useEffect, useRef, useState } from 'react';
import { useNear } from '../../lib/use-near';
import type { Version } from './ShippedSwitch';

export type LiveScreen = 'insights' | 'cashflow' | 'invoices' | 'taxes' | 'bills' | 'admin';

/** The day the film on /tide was made on, so every page tells the same story */
const DAY = '2027-01-04';

/**
 * One working screen of the concept. A picture of the same phone stands there until the app behind it is ready.
 * `day` opens it on another day, and then its picture has that day in its name.
 */
export function LivePhone({ screen, label, version = 'Today', day = DAY }: { screen: LiveScreen; label: string; version?: Version; day?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const near = useNear(box);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ shipped: version === 'What shipped' }, window.location.origin);
  }, [version, ready]);

  return (
    <div ref={box} className="live-phone" data-ready={ready}>
      <img src={`/tide-today/questions/${screen}${day === DAY ? '' : `-${day}`}-phone.webp`} alt="" width={842} height={1760} loading="lazy" />
      {near && (
        <iframe ref={frame} src={`/tide-today/film-phone.html?day=${day}&screen=${screen}`} title={label} onLoad={() => setReady(true)} />
      )}
    </div>
  );
}
