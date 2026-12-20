// merge-elementor-sections.mjs - join per-section Elementor JSON files into ONE importable page.
// usage: node merge-elementor-sections.mjs <dir> <out.json> [title] [--mode pro|free] [--site-class ww]
//   <dir> holds json/NN-name.json (one top-level container each) and css/NN-name.css
//
// --mode pro  (default)  each section's CSS goes into that section container's own Pro "Custom CSS"
//                        (element settings.custom_css, travels with the element JSON). HTML widgets stay only for real embeds.
// --mode free            Free has no Custom CSS: ALL CSS goes into ONE HTML widget at the top.
// Both modes also write <out>-custom-css.css (all CSS) in case you want to paste it by hand.
//
// Fixes for real bugs found in builder output:
//   - widgets use _css_classes, containers use css_classes (swapped keys are silently ignored)
//   - nested-carousel slides use slide_title (not item_title)
//   - page_settings.custom_css is NOT carried by an import, so it is never used here
//   - boxed sections: absolute decorations were positioned against the 1140px inner box; base CSS makes them use the full-width section
//   - reports duplicate element ids
// It does NOT force accordion state: copy what the live page does (probe it, see clone-existing-site.md).
import fs from 'node:fs';
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv.splice(i, 2)[1] : dflt; };
const mode = opt('--mode', 'pro');
const siteClass = opt('--site-class', 'ww');
const [dir, outFile, title = 'Merged page'] = argv;
if (!dir || !outFile) { console.log('usage: node merge-elementor-sections.mjs <dir> <out.json> [title] [--mode pro|free] [--site-class ww]'); process.exit(1); }

const names = fs.readdirSync(`${dir}/json`).filter((n) => /^\d\d-.*\.json$/.test(n)).sort();
const cssOf = (n) => { const f = `${dir}/css/${n.replace(/\.json$/, '.css')}`; return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };

const fix = (n) => {
  const st = n.settings || {};
  if (n.elType === 'widget' && 'css_classes' in st) { st._css_classes = st.css_classes; delete st.css_classes; }
  if (n.elType === 'container' && '_css_classes' in st) { st.css_classes = st.css_classes ? st.css_classes + ' ' + st._css_classes : st._css_classes; delete st._css_classes; }
  if (n.widgetType === 'nested-carousel' && Array.isArray(st.carousel_items)) st.carousel_items.forEach((it) => { if ('item_title' in it) { it.slide_title = it.item_title; delete it.item_title; } });
  (n.elements || []).forEach(fix);
};
const sections = names.map((n) => JSON.parse(fs.readFileSync(`${dir}/json/${n}`, 'utf8')).content[0]);
sections.forEach(fix);
// every section carries the site class so the base CSS below can find it
sections.forEach((s) => { const c = s.settings.css_classes || ''; if (!c.split(' ').includes(`${siteClass}-sec`)) s.settings.css_classes = (`${siteClass}-sec ` + c).trim(); });

const base = `/* base (merge script): decorations positioned against the full-width section, not the boxed inner wrapper */
.${siteClass}-sec { position: relative; }
.${siteClass}-sec > .e-con-inner { position: static !important; }
`;
const allCss = base + names.map((n) => `\n/* ===== ${n} ===== */\n` + cssOf(n)).join('\n');
fs.writeFileSync(outFile.replace(/\.json$/, '-custom-css.css'), allCss);

let content;
if (mode === 'free') {
  const nl = String.fromCharCode(10);
  const styleBox = { id: 'st00box', elType: 'container', isInner: false, settings: { content_width: 'full', padding: { unit: 'px', top: '0', right: '0', bottom: '0', left: '0', isLinked: false }, css_classes: `${siteClass}-styles`, min_height: { unit: 'px', size: 0, sizes: [] } }, elements: [{ id: 'st00htm', elType: 'widget', widgetType: 'html', settings: { html: '<style>' + nl + allCss + nl + '</style>' }, elements: [] }] };
  content = [styleBox, ...sections];
} else {
  sections.forEach((s, i) => { s.settings.custom_css = (i === 0 ? base : '') + cssOf(names[i]); });
  content = sections;
}
const out = { version: '0.4', title, type: 'page', page_settings: { template: 'elementor_header_footer', hide_title: 'yes', css_classes: `${siteClass}-home` }, content };
fs.writeFileSync(outFile, JSON.stringify(out));
JSON.parse(fs.readFileSync(outFile, 'utf8'));
const ids = new Map(); let dup = 0;
const walk = (n) => { if (n.id) { if (ids.has(n.id)) dup++; ids.set(n.id, 1); } (n.elements || []).forEach(walk); };
out.content.forEach(walk);
console.log(`merged ${names.length} sections (${mode}), ${ids.size} elements, ${dup} duplicate ids -> ${outFile}`);
if (mode === 'pro') console.log('Pro: CSS lives in each section container (Advanced > Custom CSS). After importing, run inspect-site.mjs on the page and check your .class rules are present.');
