import type { Reel, Sheets } from '../../lib/film';

const FILM = '/tide-today/film';
/** Every picture of the film, sharp */
const ALL = 191;
const SHEETS = { sheets: 6, across: 4, count: 96, of: ALL };
const small = (shape: 'wide' | 'tall', width: number, height: number): Sheets => ({ path: `${FILM}/${shape}-small/01.webp`, width, height, ...SHEETS });

/** The Tide film, for wide windows and for phones held upright */
export const WIDE: Reel = { path: `${FILM}/wide/0001.webp`, count: ALL, width: 1728, height: 960, fill: 0.74, small: small('wide', 864, 480) };
export const TALL: Reel = { path: `${FILM}/tall/0001.webp`, count: ALL, width: 810, height: 1440, fill: 0.71, centre: 0.42, small: small('tall', 405, 720) };
