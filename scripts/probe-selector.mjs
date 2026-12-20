// probe-selector.mjs - READ-ONLY: print box + computed styles of elements matching CSS selectors.
// Use it to measure ONE component exactly (FAQ item, button, card) instead of reading a whole dump.
// usage: node probe-selector.mjs <url> <width> "<selector>" ["<selector2>" ...]
//   add  --click "<selector>"  to click a harmless toggle first (accordion title) and measure the OPEN state.
// needs Node 22+ and Chrome/Edge. Never submit forms or log in with it.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const ci = args.indexOf('--click');
const clickSel = ci >= 0 ? args.splice(ci, 2)[1] : null;
const [url, w, ...sels] = args;
if (!url || !w || !sels.length) { console.log('usage: node probe-selector.mjs <url> <width> "<selector>" ... [--click "<selector>"]'); process.exit(1); }
const bins = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const bin = bins.find((p) => { try { return !!p && fs.statSync(p).isFile(); } catch { return false; } });
if (!bin) { console.log('No Chrome/Edge found'); process.exit(2); }
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
const port = 9900 + Math.floor(Math.random() * 90);
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (c) => { try { chrome.kill(); } catch {} process.exit(c); };
setTimeout(() => done(5), 120000).unref();
let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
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
for (let y = 0; y < H; y += 500) { await ev(`window.scrollTo(0,${y})`); await sleep(250); }
await sleep(1000);
if (clickSel) { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(clickSel)}); if(e){e.scrollIntoView({block:'center'}); e.click();} })()`); await sleep(900); }
const keys = ['display', 'position', 'width', 'height', 'padding', 'margin', 'gap', 'backgroundColor', 'backgroundImage', 'color', 'fontFamily', 'fontSize', 'lineHeight', 'fontWeight', 'letterSpacing', 'textTransform', 'textAlign', 'border', 'borderRadius', 'boxShadow', 'flexDirection', 'justifyContent', 'alignItems', 'order', 'transition', 'transform', 'opacity', 'zIndex', 'top', 'right', 'bottom', 'left'];
const res = await ev(`(() => { const keys = ${JSON.stringify(keys)}; const out = {};
  for (const sel of ${JSON.stringify(sels)}) { out[sel] = [...document.querySelectorAll(sel)].slice(0, 6).map((el) => { const s = getComputedStyle(el), b = el.getBoundingClientRect();
    const o = { tag: el.tagName, cls: (el.className && el.className.baseVal === undefined ? el.className : '').toString().slice(0, 80), box: [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)], text: (el.innerText || '').trim().slice(0, 50) };
    keys.forEach((k) => { let v = s[k]; if (k === "fontFamily" && v) v = v.split(",")[0]; if (v && v !== 'none' && v !== 'normal' && v !== 'auto' && v !== '0px' && v !== 'rgba(0, 0, 0, 0)' && v !== 'static') o[k] = v; });
    const pr = el.querySelector(':scope > svg, :scope svg'); if (pr) { const ib = pr.getBoundingClientRect(); o.svgBox = [Math.round(ib.left), Math.round(ib.top + scrollY), Math.round(ib.width), Math.round(ib.height)]; o.svgFill = getComputedStyle(pr).fill; }
    const cb = el.matches && el.matches('[open]'); if (cb) o.open = true; return o; }); }
  return JSON.stringify(out); })()`);
console.log(res);
ws.close(); done(0);
