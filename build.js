// Builds the DF Dictionary app page from this repository.
//
//   node build.js          Check data.json, then build index.html (+ fonts) for the Android app.
//   node build.js --bump   Same, but first stamp data.json with a new version. Use this after
//                          changing any terms or reviews, so the app offers the new content.
//   node build.js --check  Only check data.json for mistakes; build nothing.
//   --out=<folder>         Where to write the app files. Default: the www folder of the Capacitor project next to
//                          this one (df-dictionary-app or df-dictionary), otherwise ./www
//
// No packages needed: plain Node.js 18 or newer.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const args = process.argv.slice(2);
const DATA_URL = 'https://raw.githubusercontent.com/jags-jd/df-dictionary-data/main/data.json';
const SYSTEMS = ['Switch 2', 'Switch 2 ports', 'Switch', 'PS5'];
const CATS = ['frames', 'resolution', 'lighting', 'geometry', 'post', 'display', 'hardware', 'jargon'];
const FONTS = [
  ['Barlow Condensed', 'barlow-condensed', [600, 700]],
  ['IBM Plex Sans', 'ibm-plex-sans', [400, 500, 600]],
  ['JetBrains Mono', 'jetbrains-mono', [500]],
];

function stop(msg) { console.error('\nStopped: ' + msg); process.exit(1); }

/* ---------- load and check data.json ---------- */
const dataPath = path.join(root, 'data.json');
let data;
try { data = JSON.parse(fs.readFileSync(dataPath, 'utf8')); }
catch (e) { stop('data.json is not valid JSON (' + e.message + ').'); }
if (!Array.isArray(data.glossary) || !Array.isArray(data.reviews)) stop('data.json needs "glossary" and "reviews" lists.');

const terms = new Set();
for (const c of data.glossary) for (const t of c.terms || []) {
  if (!Array.isArray(t) || t.length < 3) stop(`a glossary term in "${c.name}" needs [name, meaning, judge, deeper?].`);
  terms.add(t[0]);
}
const problems = [];
const seen = new Set();
for (const r of data.reviews) {
  const who = `${r.system} | ${r.game}`;
  for (const k of ['game', 'system', 'date', 'headline', 'findings']) if (!r[k]) problems.push(`${who}: missing "${k}"`);
  if (!SYSTEMS.includes(r.system)) problems.push(`${who}: system must be one of ${SYSTEMS.join(', ')}`);
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(r.date || '')) problems.push(`${who}: date must look like 2026-11-30`);
  if (seen.has(who)) problems.push(`${who}: listed twice`);
  seen.add(who);
  for (const f of r.findings || []) {
    if (!CATS.includes(f.cat)) problems.push(`${who}: finding category "${f.cat}" is not one of ${CATS.join(', ')}`);
    const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g; let m;
    while ((m = re.exec(f.text || ''))) { const name = m[2] || m[1]; if (!terms.has(name)) problems.push(`${who}: link [[${m[0].slice(2, -2)}]] points to "${name}", which isn't a glossary term`); }
  }
}
if (problems.length) stop('data.json has ' + problems.length + ' problem(s):\n  - ' + problems.join('\n  - '));
console.log(`data.json OK: ${terms.size} terms, ${data.reviews.length} reviews.`);
if (args.includes('--check')) process.exit(0);

/* ---------- optional version bump ---------- */
data.reviews.sort((a, b) => String(b.date).localeCompare(String(a.date)));
if (args.includes('--bump')) {
  data.version = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  fs.writeFileSync(dataPath, JSON.stringify({ version: data.version, glossary: data.glossary, reviews: data.reviews }));
  console.log('data.json version set to ' + data.version + '. Commit and push it so the app can download it.');
}

/* ---------- build the app page ---------- */
const outArg = args.find(a => a.startsWith('--out='));
// The Capacitor project sits next to this folder, as df-dictionary-app (or df-dictionary).
const sibling = ['df-dictionary-app', 'df-dictionary'].map(n => path.join(root, '..', n, 'www')).find(p => fs.existsSync(p));
const out = outArg ? path.resolve(outArg.slice(6)) : (sibling || path.join(root, 'www'));
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

let shell = fs.readFileSync(path.join(root, 'app', 'shell.html'), 'utf8');
const json = v => JSON.stringify(v).replace(/<\//g, '<\\/');
for (const [slot, value] of [['__glossary__', json(data.glossary)], ['__reviews__', json(data.reviews)]]) {
  if (!shell.includes(slot)) stop(`app/shell.html is missing the ${slot} slot.`);
  shell = shell.replace(slot, () => value);
}
shell = shell.replace('__dataversion__', data.version).replace('__dataurl__', DATA_URL);
// The app carries its own fonts, so drop the Google Fonts links.
shell = shell.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\n/g, '')
             .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\n/g, '');

const faces = [];
for (const [family, pkg, weights] of FONTS) for (const w of weights) {
  const file = `${pkg}-latin-${w}-normal.woff2`;
  fs.copyFileSync(path.join(root, 'app', 'fonts', file), path.join(out, 'fonts', file));
  faces.push(`@font-face{font-family:"${family}";font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${file}) format("woff2")}`);
}
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>
${faces.join('\n')}
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;font:14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
img{max-width:100%}
[hidden]{display:none!important}
</style>
</head>
<body>
`;
fs.writeFileSync(path.join(out, 'index.html'), head + shell + '\n</body>\n</html>\n');
console.log('App page built in ' + out);
console.log('Next: npx cap sync, then press Run in Android Studio (only needed for design changes).');
