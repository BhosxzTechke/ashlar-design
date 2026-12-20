// probe-reference.mjs - READ-ONLY measurement of a reference site's first screen, for a design teardown.
// Use it when a reference is picked (design mode, Step 1b) BEFORE designing, so the build copies the
// CRAFT (sizes, type ladder, surfaces, borders, shadows, masks, fades) and not only the idea.
// It never clicks, types, submits or logs in.
// usage: node probe-reference.mjs <url> <outPrefix> [width=1440] [height=1000] [anchorText]
//   anchorText (optional): text of a heading further down; the page scrolls so it sits near the top, then that screen is measured.
// writes: <outPrefix>-shot@2x.png, <outPrefix>-elements.json, <outPrefix>-summary.md
// Then write <outPrefix dir>/teardown.md by hand (see references/quality-and-motion.md section 5).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, out, W = '1440', H = '1000', ANCHOR = ''] = process.argv.slice(2);
if (!url || !out) { console.log('usage: node probe-reference.mjs <url> <outPrefix> [width] [height] [anchorText]'); process.exit(1); }
const bins = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const bin = bins.find((p) => { try { return !!p && fs.statSync(p).isFile(); } catch { return false; } });
if (!bin) { console.log('No Chrome/Edge found'); process.exit(2); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
const port = 9300 + Math.floor(Math.random() * 500);
const ch = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (c) => { try { ch.kill(); } catch {} process.exit(c); };
setTimeout(() => { console.log('timeout'); done(5); }, 110000).unref();
let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? null : r.result.value; };

await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 2, mobile: +W < 700 });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(9000); // let hero animations finish
if (ANCHOR) {
  const H0 = await ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H0; y += 500) { await ev('window.scrollTo(0,' + y + ')'); await sleep(250); } // wake lazy and reveal content
  const found = await ev('(()=>{const t=' + JSON.stringify(ANCHOR) + ';const el=[...document.querySelectorAll("h1,h2,h3,h4,p,span,div")].find(e=>e.children.length<4&&e.textContent.trim().startsWith(t));if(!el)return false;document.documentElement.style.scrollBehavior="auto";window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-40);return true})()');
  if (!found) { console.log('anchor text not found: ' + ANCHOR); done(3); }
  await sleep(3500);
}
const shot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(out + '-shot@2x.png', Buffer.from(shot.data, 'base64'));

const els = await ev(`(()=>{
 const H=${+H};
 const pick=(el)=>{const c=getComputedStyle(el),r=el.getBoundingClientRect();
  const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
  return {tag:el.tagName.toLowerCase(),cls:String(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className||'').slice(0,60),
   x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),text:own?el.textContent.trim().slice(0,40):'',
   font:c.fontFamily.split(',')[0].replace(/"/g,'')+' '+c.fontSize+'/'+c.lineHeight+' w'+c.fontWeight+' ls '+c.letterSpacing,color:c.color,
   bg:c.backgroundColor,bgi:c.backgroundImage.slice(0,160),border:c.borderTopWidth+' '+c.borderTopStyle+' '+c.borderTopColor,radius:c.borderTopLeftRadius,
   shadow:c.boxShadow.slice(0,220),mask:(c.maskImage||c.webkitMaskImage||'none').slice(0,200),opacity:c.opacity,transform:c.transform,filter:c.filter,backdrop:c.backdropFilter}};
 return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.top<H&&r.bottom>0&&r.width>0&&r.height>0}).map(pick);
})()`) || [];
fs.writeFileSync(out + '-elements.json', JSON.stringify(els, null, 1));
const fonts = await ev(`[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)`) || [];

// summary: type ladder + decorated surfaces (what makes it feel premium)
const types = {};
els.filter((e) => e.text).forEach((e) => { const k = e.font + ' | ' + e.color; (types[k] = types[k] || []).push(e.text); });
const deco = els.filter((e) => e.bg !== 'rgba(0, 0, 0, 0)' || !e.border.startsWith('0px') || e.shadow !== 'none' || (e.mask && e.mask !== 'none') || e.bgi !== 'none' || e.opacity !== '1' || e.filter !== 'none' || (e.backdrop && e.backdrop !== 'none'));
const lines = [];
lines.push(`# Reference probe: ${url}`, `Viewport ${W}x${H}. Fonts loaded: ${[...new Set(fonts)].join(', ') || 'unknown'}.`, '',
  '## Type ladder (font size/line-height, weight, tracking | colour :: examples), most used first');
Object.entries(types).sort((a, b) => b[1].length - a[1].length).slice(0, 40).forEach(([k, v]) => lines.push(`- ${v.length}x ${k} :: ${v.slice(0, 4).join(' / ')}`));
lines.push('', '## Decorated surfaces (fills, borders, radii, shadows, masks, gradients, opacity), top to bottom');
deco.slice(0, 120).forEach((e) => lines.push('- ' + [`${e.tag}.${e.cls.split(' ')[0]}`, `${e.x},${e.y} ${e.w}x${e.h}`, e.bg !== 'rgba(0, 0, 0, 0)' ? 'bg ' + e.bg : '', e.bgi !== 'none' ? 'bgi ' + e.bgi : '', !e.border.startsWith('0px') ? 'border ' + e.border : '', e.radius !== '0px' ? 'r ' + e.radius : '', e.shadow !== 'none' ? 'shadow ' + e.shadow : '', e.mask && e.mask !== 'none' ? 'mask ' + e.mask : '', e.opacity !== '1' ? 'opacity ' + e.opacity : '', e.transform !== 'none' ? 'transform ' + e.transform : '', e.backdrop && e.backdrop !== 'none' ? 'backdrop ' + e.backdrop : ''].filter(Boolean).join(' | ')));
lines.push('', 'Next: read the screenshot with this file and write teardown.md: hierarchy, how the hero visual is layered, the UI type ladder, controls, icons, content, motion, and what to take for this client (structure and craft only, never names, logos or wording).');
fs.writeFileSync(out + '-summary.md', lines.join('\n'));
console.log(`elements ${els.length}, type styles ${Object.keys(types).length}, decorated ${deco.length} -> ${out}-summary.md`);
done(0);
