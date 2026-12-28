// Packs the Tide concept for the site: node scripts/tide-today.mjs <folder with the concept>
// It writes tide.js, tide.css, show.css and the fonts. The three pages around them are written by hand.
import { build, transform } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Which folder is the concept in? node scripts/tide-today.mjs <folder>');
const to = path.resolve(import.meta.dirname, '../public/tide-today');
const read = name => readFile(path.join(from, name), 'utf8');

/** The strip above the full-screen app (index.html). The app's rules for short phones count without it. */
const STRIP = 36;

await mkdir(path.join(to, 'fonts'), { recursive: true });

await build({
  stdin: {
    contents: `export { phone } from './phone.js'; export { cell, show } from './show.js'; export { change } from './books.js';`,
    resolveDir: path.resolve(from),
  },
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'esnext',
  legalComments: 'none',
  outfile: path.join(to, 'tide.js'),
});

const css = async (names, edit = t => t) => {
  const text = edit((await Promise.all(names.map(read))).join('\n'));
  return (
    await transform(text, { loader: 'css', minify: true, target: 'esnext', legalComments: 'none' })
  ).code;
};

const belowStrip = t =>
  t
    .replace(/@media \(max-height: (\d+)px\)/g, (_, px) => `@media (max-height: ${+px + STRIP}px)`)
    .replaceAll('100dvh', `calc(100dvh - ${STRIP}px)`)
    .replace(/([\d.]+)vh\b/g, (_, n) => `calc(${n} * (1vh - ${STRIP / 100}px))`);

await writeFile(path.join(to, 'tide.css'), await css(['look.css', 'phone.css'], belowStrip));
await writeFile(path.join(to, 'show.css'), await css(['show.css']));
for (const f of ['geist-latin.woff2'])
  await copyFile(path.join(from, 'fonts', f), path.join(to, 'fonts', f));
