// summarize-dump.mjs - turn a big inspect-site.mjs JSON into a short readable table (saves tokens).
// usage: node summarize-dump.mjs <dump.json> [sections|text|decor|hover|motion|all]
import fs from 'node:fs';
const [file, what = 'all'] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const row = (...c) => console.log(c.join(' | '));
if (['sections', 'all'].includes(what)) {
  console.log(`## Sections @${d.width}px, page height ${d.height}`);
  d.sections.filter((s) => s.box[3] > 30).forEach((s) => row(s.tag + '.' + s.cls.split(' ')[0], 'y' + s.box[1], s.box[2] + 'x' + s.box[3], 'pad ' + s.pad, 'bg ' + s.bg + (s.bgImg !== 'none' ? ' img(' + s.bgAttach + ')' : '')));
}
if (['text', 'all'].includes(what)) {
  console.log('## Text (tag | text | font | colour)');
  d.text.forEach((t) => row(t.tag, t.t.slice(0, 40), t.f, t.c));
}
if (['decor', 'all'].includes(what)) {
  console.log('## Decorations (file | % of parent: left/right/top/bottom | size | transform = parallax offset!)');
  (d.decor || []).forEach((x) => row((x.src || x.cls).split('/').pop().slice(0, 28), x.percentOfParent ? ['L' + x.percentOfParent.left, 'R' + x.percentOfParent.right, 'T' + x.percentOfParent.top, 'B' + x.percentOfParent.bottom].join(' ') : '-', x.size.join('x'), x.transform, 'z' + x.zIndex, x.shown ? 'shown' : 'hidden'));
  console.log('## Arrows');
  (d.arrows || []).forEach((x) => row(x.cls.slice(0, 30), x.percentOfParent ? 'L' + x.percentOfParent.left + ' R' + x.percentOfParent.right + ' T' + x.percentOfParent.top : '-', x.size.join('x'), x.bg, x.border || '', x.rules.map((r) => r.media + ' ' + r.css.slice(0, 60)).join(' ; ')));
}
if (['hover', 'all'].includes(what)) {
  console.log('## Hover rules');
  d.hover.forEach((h) => row(h.sel.slice(0, 80), h.css.slice(0, 100)));
}
if (['motion', 'all'].includes(what)) {
  console.log('## Sticky/fixed'); d.sticky.forEach((s) => row(s.cls.slice(0, 40), s.pos, 'top ' + s.top));
  console.log('## Transitions/animations'); d.transitions.slice(0, 40).forEach((t) => row(t.cls.slice(0, 40), t.prop || t.animation, t.dur));
  console.log('## Carousels'); d.carousels.forEach((c) => row(c.cls.slice(0, 40), c.slides + ' slides'));
  console.log('## Breakpoints'); console.log(d.breakpoints.join('\n'));
}
