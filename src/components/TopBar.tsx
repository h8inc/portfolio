import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { trackOutboundLink } from '../lib/analytics';
import { useHideOnScroll } from '../lib/use-hide-on-scroll';

const EMAIL_URL = 'mailto:hello@atanasterziev.com';

const LINKS = [
  { to: '/design', label: 'Design' },
  { to: '/growth', label: 'Growth' },
  { to: '/about', label: 'About' }
];

/** Site bar shown on Home and on every page that slides over it. Hides on scroll down, returns on scroll up. */
export function TopBar() {
  const ref = useRef<HTMLElement>(null);
  const hidden = useHideOnScroll(ref);

  return (
    <header
      ref={ref}
      className={`sticky top-3 z-50 px-3 sm:px-6 pt-3 transition-transform duration-300 ease-out focus-within:translate-y-0 motion-reduce:transition-none ${
        hidden ? '-translate-y-[calc(100%+1.5rem)]' : 'translate-y-0'
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-12 sm:h-14 max-w-4xl items-center rounded-full border-[3px] border-black bg-[#FAF7F0] pl-4 sm:pl-6 pr-1.5 text-sm sm:text-base text-[#130F25]"
      >
        <Link to="/" className="mr-auto font-bold whitespace-nowrap" style={{ fontFamily: 'Aeonik Extended' }} aria-label="Nasko Terziev, home">
          Nasko<span className="hidden sm:inline"> Terziev</span>
        </Link>
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `rounded-full px-2.5 sm:px-4 py-2 hover:bg-[#EDEAE4] ${isActive ? 'font-bold underline decoration-orange-500 decoration-[3px] underline-offset-[6px]' : ''}`
            }
          >
            {l.label}
          </NavLink>
        ))}
        <a
          href={EMAIL_URL}
          onClick={() => trackOutboundLink(EMAIL_URL, 'Email')}
          className="ml-1 inline-flex h-8 sm:h-10 items-center gap-2 rounded-full bg-[#130F25] px-3 sm:px-4 font-medium text-white hover:bg-black"
          aria-label="Email me"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Email</span>
        </a>
      </nav>
    </header>
  );
}
