// diff-dumps.mjs - compare LIVE vs BUILT dumps and print only the mismatches (saves tokens).
// usage: node diff-dumps.mjs <live.json> <built.json> [tolerancePx=2]
import fs from 'node:fs';
const [a, b, tol = 2] = process.argv.slice(2);
const L = JSON.parse(fs.readFileSync(a, 'utf8')), B = JSON.parse(fs.readFileSync(b, 'utf8'));
const bad = [];
// text elements: match by text, compare size, font, colour, position
const key = (t) => t.t.slice(0, 40);
// same text can repeat (buttons, labels): pair the 1st with the 1st, 2nd with 2nd
const seen = new Map(), pool = new Map();
B.text.forEach((t) => { const k = key(t); (pool.get(k) || pool.set(k, []).get(k)).push(t); });
for (const t of L.text) {
  const k = key(t); const n = seen.get(k) || 0; seen.set(k, n + 1);
  const o = (pool.get(k) || [])[n];
  if (!o) { bad.push(`MISSING text: "${key(t)}"`); continue; }
  if (t.f !== o.f) bad.push(`FONT "${key(t)}": live ${t.f} | built ${o.f}`);
  if (t.c !== o.c) bad.push(`COLOUR "${key(t)}": live ${t.c} | built ${o.c}`);
  const dx = Math.abs(t.box[0] - o.box[0]), dw = Math.abs(t.box[2] - o.box[2]), dh = Math.abs(t.box[3] - o.box[3]);
  if (dx > tol * 4 || dw > tol * 4 || dh > tol) bad.push(`BOX "${key(t)}": live ${t.box} | built ${o.box}`);
}
// images: match by file name
const f = (s) => s.split('/').pop().split('?')[0];
const bi = new Map(B.imgs.map((i) => [f(i.src), i]));
for (const i of L.imgs) {
  const o = bi.get(f(i.src));
  if (!o) { bad.push(`MISSING image: ${f(i.src)}`); continue; }
  if (Math.abs(i.box[2] - o.box[2]) > tol * 2 || Math.abs(i.box[3] - o.box[3]) > tol * 2) bad.push(`IMG ${f(i.src)}: live ${i.box.slice(2)} | built ${o.box.slice(2)}`);
  if (i.rad !== o.rad) bad.push(`IMG radius ${f(i.src)}: live ${i.rad} | built ${o.rad}`);
}
// hover rules count and sticky
if (B.hover.length < L.hover.length * 0.3) bad.push(`HOVER: live has ${L.hover.length} rules, built only ${B.hover.length} (check card/button/image hover)`);
if (L.sticky.length && !B.sticky.length) bad.push('STICKY: live has sticky/fixed elements, built has none');
if (Math.abs(L.height - B.height) > 30) bad.push(`PAGE HEIGHT: live ${L.height} | built ${B.height}`);
console.log(bad.length ? bad.join('\n') : 'No mismatches above tolerance.');
console.log(`\n${bad.length} mismatch(es)`);
