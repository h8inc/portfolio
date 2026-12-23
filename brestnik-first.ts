import fs from 'fs';
import path from 'path';
import { transformWithEsbuild, type Plugin } from 'vite';

/** The first thing on /brestnik: the map's opening picture with the people already moving in it, inside the page itself, so nothing has to load before it.
 *
 *  Without this the picture waits for a chain: page, site code, map frame, map code, map data, picture. The build writes `brestnik.html` next to `index.html`; Netlify
 *  serves it for /brestnik, and every other page stays as it is. `BrestnikMap` takes the layer over and lets go of it once the map behind it shows the same view. */

const MAP = 'public/brestnik-map';
const TALL = '(max-aspect-ratio:22/25)'; // the map is 88% of the window high; above this shape it uses its upright views

async function parts(root: string) {
  const read = (f: string) => fs.readFileSync(path.resolve(root, MAP, f), 'utf8');
  const v = read('index.html').match(/lite\.js\?v=(\d+)/)?.[1] ?? '';
  const data = JSON.parse(read('public/life/first.json'));
  const life = (await transformWithEsbuild(read('src/life.js'), 'life.js', { minify: true, legalComments: 'none' })).code.trim().replace(/export\s*\{\s*(\w+) as Life\s*\};?$/, 'const Life=$1;').replace(/export (class Life\b)/, '$1');
  if (/\bexport\b/.test(life) || !/\bLife\b/.test(life)) throw new Error('brestnik-first: src/life.js looks different from what this expects');
  const at = '/brestnik-map/public/';
  const pic = (k: string) => `${at}lite/${data.views[k].u}?v=${v}`;
  // A big screen stretches that picture to three times its size: there a sharp one is laid over it as soon as it has come (changing the picture itself would leave the blue behind it bare for a moment)
  const sharp = JSON.parse(read('public/lite/lite.json')).wide.sharp as string;
  const people = (k: string) => `${at}life/first-${k}.webp?v=${v}`;
  // life.js is one class; the few lines below run it over the picture until the map takes over
  const run = `(()=>{${life};
const D=${JSON.stringify(data)},k=matchMedia('${TALL}').matches?'tall':'wide',V=D.views[k],box=document.getElementById('first'),pic=box.querySelector('img'),c=box.querySelector('canvas'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,s=new Image;
window.__lifeT0=Date.now();window.__lifeFirst=true;const seen=pic.decode().catch(()=>{});window.__firstSeen=Promise.race([seen,new Promise(r=>setTimeout(r,1500))]);seen.then(()=>{performance.mark('first-picture');if(k==='wide'&&box.clientWidth*devicePixelRatio>V.w*1.25){const b=new Image;b.src='${at}lite/${sharp}?v=${v}';b.alt='';b.decoding='sync';b.decode().then(()=>{if(window.__lifeFirst&&pic.currentSrc.includes(V.u))pic.parentNode.after(b)}).catch(()=>{})}});s.src=k==='tall'?'${people('tall')}':'${people('wide')}';
Promise.all([seen,s.decode()]).then(()=>{const L=new Life(D,[s,D.first[k]]);let last=0;performance.mark('first-people');requestAnimationFrame(function draw(t){if(!window.__lifeFirst)return;requestAnimationFrame(draw);if(t-last<30)return;last=t;
const r=Math.min(devicePixelRatio||1,2),w=Math.round(box.clientWidth*r),h=Math.round(box.clientHeight*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.clearRect(0,0,w,h);if(pic.currentSrc.includes(V.u))L.draw(g,w,h,V,[V.w,V.h],V.u,still?6:(Date.now()-window.__lifeT0)/1000)})}).catch(()=>{})})()`;
  const head = `<link rel="preload" as="image" href="${pic('tall')}" media="${TALL}" fetchpriority="high"><link rel="preload" as="image" href="${pic('wide')}" media="not all and ${TALL}" fetchpriority="high">
<style>body{margin:0}#first{position:absolute;top:0;left:0;right:0;height:88vh;height:88svh;min-height:560px;overflow:hidden;background:#8fa3c4;pointer-events:none;transition:opacity .35s}@media(max-height:500px){#first{min-height:94vh;min-height:94svh}}@media(max-width:639.98px){#first{top:-8px}}#first img,#first canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#first.held{top:0;height:100%;min-height:0}</style>`;
  // top -8px: on phones the page's own map section starts 8 px above the edge (its bar is lower there), so nothing jumps when the section takes the picture over
  const body = `<div id="first" aria-hidden="true"><picture><source media="${TALL}" srcset="${pic('tall')}"><img src="${pic('wide')}" alt="" fetchpriority="high" decoding="async"></picture><canvas></canvas></div><script>${run}</script>`;
  return { head, body };
}

export function brestnikFirst(): Plugin {
  let root = '';
  let out = '';
  let building = false;
  return {
    name: 'brestnik-first',
    configResolved(c) {
      root = c.root;
      out = path.resolve(c.root, c.build.outDir);
      building = c.command === 'build';
    },
    // While developing, the page is made on the fly
    transformIndexHtml: {
      order: 'post',
      async handler(html, ctx) {
        if (building || !/^\/brestnik\/?(\?|$)/.test(ctx.originalUrl ?? '')) return html;
        const p = await parts(root);
        return html.replace('</head>', () => `${p.head}</head>`).replace('<div id="root">', () => `${p.body}<div id="root">`);
      },
    },
    async closeBundle() {
      if (!building) return;
      const p = await parts(root);
      let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
      // Pictures of other pages, and the fonts, would arrive before this page's own picture. The fonts still come as soon as the styles ask for them.
      html = html.replace(/\s*<link rel="preload" as="(image|font)"[^>]*>/g, '');
      // The styles and the site's code start once the picture is there (or after a second and a half), so they don't share the connection with it.
      // The code runs once the styles are in, so nothing shows unstyled.
      const css = [...html.matchAll(/\s*<link rel="stylesheet" crossorigin href="([^"]+)">/g)].map((m) => (html = html.replace(m[0], ''), m[1]));
      const js = html.match(/\s*<script type="module" crossorigin src="([^"]+)"><\/script>/);
      if (!css.length || !js) throw new Error('brestnik-first: index.html looks different from what this expects');
      html = html.replace(js[0], '').replace(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]+)">/, '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'">');
      const start = `<script>window.__firstSeen.then(()=>{const h=document.head,p=document.createElement('link');p.rel='modulepreload';p.crossOrigin='';p.href='${js[1]}';h.append(p);return Promise.all(${JSON.stringify(css)}.map(u=>new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.crossOrigin='';l.onload=l.onerror=r;l.href=u;h.append(l)})))}).then(()=>import('${js[1]}'))</script>`;
      html = html
        .replace(/(<meta name="viewport"[^>]*>)/, (m) => `${m}\n    ${p.head}`)
        .replace('<div id="root"></div>', () => `${p.body}\n    <div id="root"></div>\n    ${start}`);
      fs.writeFileSync(path.join(out, 'brestnik.html'), html);
    },
  };
}
