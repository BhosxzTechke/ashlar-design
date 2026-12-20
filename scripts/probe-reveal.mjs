#!/usr/bin/env node
/*
  probe-reveal.mjs - scrolls the page slowly at a real viewport and lists every animated block
  ([data-reveal], .reveal-like classes, [data-wipe]) that never became visible ("is-in"
  missing, or opacity 0, or still clipped). Use it after adding scroll animations.

  usage: node probe-reveal.mjs <url|file:///abs/path.html> [width=1440] [height=900] [selector]
  default selector: [data-reveal], [data-wipe], .fo-reveal, .reveal
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, w = '1440', h = '900', sel = '[data-reveal], [data-wipe], .fo-reveal, .reveal'] = process.argv.slice(2);
if (!url) { console.error('usage: node probe-reveal.mjs <url> [width] [height] [selector]'); process.exit(1); }

const bin = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean).find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
if (!bin) { console.error('No Chrome/Edge/Chromium found. Set CHROME_PATH.'); process.exit(2); }

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
const port = 9800 + Math.floor(Math.random() * 150);
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { console.error('Timed out after 120s (browser did not respond).'); try { chrome.kill(); } catch {} process.exit(5); }, 120000).unref();
let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result.value;

await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send('Page.navigate', { url });
await sleep(3000);
const H = await ev('document.documentElement.scrollHeight');
for (let y = 0; y < H; y += 500) { await ev(`scrollTo(0,${y})`); await sleep(450); }
await sleep(2500);

const res = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll(${JSON.stringify(sel)})].map(e => {
  const cs = getComputedStyle(e); const img = e.querySelector('img'); const ics = img ? getComputedStyle(img) : null;
  return { el: e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).trim().split(/\\s+/).join('.') : ''),
    isIn: e.classList.contains('is-in'), opacity: cs.opacity, clip: cs.clipPath, imgClip: ics ? ics.clipPath : '' };
}))`));
const bad = res.filter((r) => !r.isIn || r.opacity === '0' || /100%/.test(r.clip) || /100%/.test(r.imgClip));
console.log(`checked ${res.length} animated blocks at ${w}x${h}`);
if (!bad.length) console.log('OK: every block became visible');
else { console.log(`NOT VISIBLE (${bad.length}):`); bad.forEach((b) => console.log(' -', b.el, JSON.stringify(b))); }
chrome.kill();
process.exit(bad.length ? 4 : 0);
