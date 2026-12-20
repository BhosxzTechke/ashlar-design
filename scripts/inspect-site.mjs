// inspect-site.mjs - READ-ONLY research of an existing page in headless Chrome.
// Dumps everything needed to rebuild it exactly: sections, text styles, images,
// backgrounds, hover rules, transitions, keyframes, sticky/fixed, breakpoints,
// Elementor motion settings, carousels, fonts.
// usage: node inspect-site.mjs <url> <width> <out.json> [shotPrefix]
//   run it at each width you need, e.g. 1912, 1024, 390
// needs Node 22+ and Chrome/Edge. It never clicks, submits or logs in.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, w, out, shotPrefix] = process.argv.slice(2);
if (!url || !w || !out) { console.log('usage: node inspect-site.mjs <url> <width> <out.json> [shotPrefix]'); process.exit(1); }
const bins = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const bin = bins.find((p) => { try { return !!p && fs.statSync(p).isFile(); } catch { return false; } });
if (!bin) { console.log('No Chrome/Edge found'); process.exit(2); }
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'inspect-'));
const port = 9800 + Math.floor(Math.random() * 100);
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (c) => { try { chrome.kill(); } catch {} process.exit(c); };
setTimeout(() => done(5), 170000).unref();
let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const page = tabs.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: 900, deviceScaleFactor: 1, mobile: +w < 700 });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(5000);
const H = await ev('document.documentElement.scrollHeight');
// scroll slowly so lazy images and reveal animations fire
for (let y = 0; y < H; y += 400) { await ev(`window.scrollTo(0,${y})`); await sleep(350); }
await ev('window.scrollTo(0,0)'); await sleep(2000);

const data = await ev(`(() => {
  const r = (n) => Math.round(n);
  const box = (el) => { const b = el.getBoundingClientRect(); return [r(b.left), r(b.top + scrollY), r(b.width), r(b.height)]; };
  const cs = (el) => getComputedStyle(el);
  const cls = (el) => (el.className && el.className.baseVal !== undefined ? el.className.baseVal : (el.className || '')).toString().slice(0, 90);
  const vis = (el) => { const b = el.getBoundingClientRect(); const s = cs(el); return b.width > 2 && b.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const out = { width: innerWidth, height: document.documentElement.scrollHeight, sections: [], text: [], imgs: [], bgs: [], sticky: [], hover: [], transitions: [], keyframes: [], breakpoints: [], carousels: [], motion: [], fonts: [], links: [] };

  // 1. sections: top-level blocks with padding, background, size
  document.querySelectorAll('body > *, main > *, .elementor > .elementor-element, .elementor-top-section, header, footer, section').forEach((el) => {
    if (!vis(el)) return; const s = cs(el);
    out.sections.push({ tag: el.tagName, cls: cls(el), box: box(el), bg: s.backgroundColor, bgImg: s.backgroundImage.slice(0, 140), bgSize: s.backgroundSize, bgPos: s.backgroundPosition, bgAttach: s.backgroundAttachment, pad: s.padding, mar: s.margin, display: s.display, flexDir: s.flexDirection, gap: s.gap, maxW: s.maxWidth });
  });

  // 2. every visible element: text styles, backgrounds, sticky/fixed, transitions
  document.querySelectorAll('*').forEach((el) => {
    if (!vis(el)) return; const s = cs(el);
    if (s.backgroundImage && s.backgroundImage !== 'none' && el.getBoundingClientRect().width > 40) out.bgs.push({ tag: el.tagName, cls: cls(el), box: box(el), img: s.backgroundImage.slice(0, 200), size: s.backgroundSize, pos: s.backgroundPosition, attach: s.backgroundAttachment, bg: s.backgroundColor, radius: s.borderRadius });
    if (s.position === 'sticky' || s.position === 'fixed') out.sticky.push({ tag: el.tagName, cls: cls(el), pos: s.position, top: s.top, zIndex: s.zIndex, box: box(el) });
    if (s.transitionDuration && s.transitionDuration !== '0s' && out.transitions.length < 120) out.transitions.push({ tag: el.tagName, cls: cls(el), prop: s.transitionProperty.slice(0, 60), dur: s.transitionDuration, ease: s.transitionTimingFunction.slice(0, 40) });
    if (s.animationName && s.animationName !== 'none') out.transitions.push({ tag: el.tagName, cls: cls(el), animation: s.animationName, dur: s.animationDuration, iter: s.animationIterationCount });
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
    if (own) out.text.push({ tag: el.tagName, t: own.slice(0, 80), box: box(el), f: s.fontFamily.split(',')[0] + ' ' + s.fontSize + '/' + s.lineHeight + ' w' + s.fontWeight + (s.textTransform !== 'none' ? ' ' + s.textTransform : '') + (s.letterSpacing !== 'normal' ? ' ls' + s.letterSpacing : ''), c: s.color, al: s.textAlign, bg: s.backgroundColor !== 'rgba(0, 0, 0, 0)' ? s.backgroundColor : undefined, rad: s.borderRadius !== '0px' ? s.borderRadius : undefined, bd: s.borderTopWidth !== '0px' ? s.borderTop : undefined, pad: (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.borderTopWidth !== '0px') ? s.padding : undefined });
    if (el.tagName === 'A' && el.href && out.links.length < 150) out.links.push({ t: (el.textContent || '').trim().slice(0, 40), href: el.href });
    // Elementor motion effects + carousel settings sit in data-settings
    const ds = el.getAttribute && el.getAttribute('data-settings');
    if (ds && /motion_fx|sticky|animation|carousel|autoplay|slides_to_show/.test(ds)) out.motion.push({ cls: cls(el), settings: ds.slice(0, 3000) });
    if (/swiper|slick|owl-carousel|splide|e-n-carousel/.test(cls(el)) && el.children.length > 1) out.carousels.push({ cls: cls(el), box: box(el), slides: el.querySelectorAll('.swiper-slide,.slick-slide,.splide__slide').length });
  });

  // 3. images
  document.querySelectorAll('img').forEach((el) => { if (!vis(el)) return; const s = cs(el); out.imgs.push({ src: (el.currentSrc || el.src), alt: el.alt, box: box(el), natural: [el.naturalWidth, el.naturalHeight], rad: s.borderRadius, bd: s.borderTopWidth !== '0px' ? s.borderTop : undefined, fit: s.objectFit, sh: s.boxShadow !== 'none' ? s.boxShadow.slice(0, 80) : undefined }); });

  // 4. stylesheet rules: hover, keyframes, breakpoints (same-origin sheets only)
  const bp = new Set();
  const walk = (rules, media) => { for (const rule of rules) {
    if (rule.type === 4) { bp.add(rule.conditionText || rule.media.mediaText); walk(rule.cssRules, rule.conditionText || rule.media.mediaText); }
    else if (rule.type === 7) out.keyframes.push({ name: rule.name, css: rule.cssText.slice(0, 400) });
    else if (rule.type === 1 && rule.selectorText && rule.selectorText.includes(':hover') && out.hover.length < 250) out.hover.push({ sel: rule.selectorText.slice(0, 160), css: rule.style.cssText.slice(0, 260), media: media || '' });
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, ''); } catch (e) { out.sheetsBlocked = (out.sheetsBlocked || 0) + 1; } }
  out.breakpoints = [...bp].filter((m) => /width/.test(m)).slice(0, 60);

  // 5. fonts in use
  const fam = new Set(); document.querySelectorAll('h1,h2,h3,h4,p,a,button,li,span').forEach((el) => fam.add(cs(el).fontFamily.split(',')[0].replace(/["']/g, '')));
  out.fonts = [...fam];
  out.fontFaces = [...document.fonts].map((f) => f.family + ' ' + f.weight + ' ' + f.status).slice(0, 30);
  // 6. decorations (stars, planets, swoops) and carousel arrows: where they sit as a PERCENT of their parent,
  //    the transform (parallax offset shows up here: do not copy a top value that includes it),
  //    and the authored CSS rules that position them (with their media query).
  const matched = (el) => { const res = []; const scan = (rules, media) => { for (const rule of rules) { if (rule.type === 4) scan(rule.cssRules, rule.conditionText || rule.media.mediaText); else if (rule.type === 1 && rule.selectorText) { let m = false; try { m = el.matches(rule.selectorText.replace(/:(hover|focus|active)/g, '')); } catch (e) {} if (m && /(^|;)\s*(left|right|top|bottom|inset|width|height|transform|z-index|position|animation)[a-z-]*\s*:/.test(rule.style.cssText)) res.push({ sel: rule.selectorText.slice(0, 120), css: rule.style.cssText.slice(0, 260), media: media || '' }); } } }; for (const sh of document.styleSheets) { try { scan(sh.cssRules, ''); } catch (e) {} } return res.slice(0, 14); };
  out.decor = []; out.arrows = [];
  document.querySelectorAll('*').forEach((el) => {
    const s = cs(el); const c = cls(el);
    const isArrow = /swiper-button|slick-arrow|carousel.*(prev|next)|elementor-swiper-button/.test(c);
    const isDecor = s.position === 'absolute' && (el.tagName === 'IMG' || (el.querySelector && el.querySelector('img'))) && el.getBoundingClientRect().width > 20;
    if (!isArrow && !isDecor) return;
    const op = el.offsetParent; const b = el.getBoundingClientRect();
    const pct = op && op.offsetWidth ? { left: +(el.offsetLeft / op.offsetWidth * 100).toFixed(2), top: +(el.offsetTop / op.offsetHeight * 100).toFixed(2), right: +((op.offsetWidth - el.offsetLeft - el.offsetWidth) / op.offsetWidth * 100).toFixed(2), bottom: +((op.offsetHeight - el.offsetTop - el.offsetHeight) / op.offsetHeight * 100).toFixed(2) } : null;
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    const row = { tag: el.tagName, cls: c, shown: vis(el), box: box(el), size: [r(b.width), r(b.height)], parent: op ? cls(op) : null, parentBox: op ? box(op) : null, percentOfParent: pct, transform: s.transform, zIndex: s.zIndex, bg: s.backgroundColor, radius: s.borderRadius, border: s.borderTopWidth !== '0px' ? s.borderTop : undefined, src: img ? (img.currentSrc || img.src) : undefined, rules: matched(el) };
    (isArrow ? out.arrows : out.decor).push(row);
  });
  out.decor = out.decor.slice(0, 60); out.arrows = out.arrows.slice(0, 12);
  return JSON.stringify(out);
})()`);
fs.writeFileSync(out, data);
console.log('saved', out, Math.round(data.length / 1024) + 'KB', 'pageHeight', H);

// scroll-behaviour probe: does the header change when scrolled? does the background stay fixed?
const probe = await ev(`(async () => {
  const hd = document.querySelector('header, .elementor-location-header, [data-elementor-type="header"]');
  const a = hd ? hd.getBoundingClientRect().top : null;
  window.scrollTo(0, 1500); await new Promise(r => setTimeout(r, 900));
  const b = hd ? hd.getBoundingClientRect().top : null;
  const hs = hd ? getComputedStyle(hd) : null;
  const res = { headerTopAtTop: a, headerTopAfterScroll: b, headerStaysOnScroll: a !== null && b === a, headerBgAfterScroll: hs ? hs.backgroundColor : null, headerHeightAfterScroll: hd ? Math.round(hd.getBoundingClientRect().height) : null };
  window.scrollTo(0, 0); return JSON.stringify(res);
})()`);
fs.writeFileSync(out.replace(/\.json$/, '-scroll.json'), probe);
console.log('scroll probe', probe);

if (shotPrefix) {
  const step = 900;
  for (let y = 0, n = 0; y < H; y += step, n++) {
    const rr = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: +w, height: Math.min(step, H - y), scale: 1 } });
    fs.writeFileSync(`${shotPrefix}-${String(n).padStart(2, '0')}.png`, Buffer.from(rr.data, 'base64'));
  }
  console.log('shots done');
}
ws.close(); done(0);
