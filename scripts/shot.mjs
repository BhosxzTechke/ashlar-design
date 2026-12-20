#!/usr/bin/env node
/*
  shot.mjs - full-page screenshot at a REAL viewport size (so 100svh heroes stay normal),
  after scrolling slowly so scroll-reveal animations fire. Prints scrollWidth vs clientWidth
  (sw > cw means horizontal overflow).

  usage: node shot.mjs <url|file:///abs/path.html> <width> <height> <out.png> [maxHeight=16000]
  needs: Node 22+ (global fetch + WebSocket) and Chrome, Edge or Chromium.
  Set CHROME_PATH to point at a browser if it is not found automatically.
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, w, h, out, maxH] = process.argv.slice(2);
if (!url || !w || !h || !out) {
  console.error('usage: node shot.mjs <url> <width> <height> <out.png> [maxHeight]');
  process.exit(1);
}

function findChrome() {
  const c = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
  ].filter(Boolean);
  return c.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
}

const bin = findChrome();
if (!bin) { console.error('No Chrome/Edge/Chromium found. Set CHROME_PATH.'); process.exit(2); }

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (code) => { try { chrome.kill(); } catch {} process.exit(code); };
setTimeout(() => { console.error('Timed out after 120s (browser did not respond).'); done(5); }, 120000).unref();

let tabs;
for (let i = 0; i < 60; i++) {
  try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {}
  await sleep(200);
}
const page = tabs && tabs.find((t) => t.type === 'page');
if (!page) { console.error('Could not connect to the browser.'); done(3); }

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;

await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(3500);

const H = await ev('document.documentElement.scrollHeight');
for (let y = 0; y < H; y += 400) { await ev(`window.scrollTo(0,${y})`); await sleep(450); }
await ev('window.scrollTo(0,0)');
await sleep(2500);

const info = await ev('JSON.stringify({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,H:document.documentElement.scrollHeight})');
const r = await send('Page.captureScreenshot', {
  format: 'png', captureBeyondViewport: true,
  clip: { x: 0, y: 0, width: +w, height: Math.min(H, +(maxH || 16000)), scale: 1 },
});
fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
const o = JSON.parse(info);
console.log(out, info, o.sw > o.cw ? 'HORIZONTAL OVERFLOW' : 'no overflow');
ws.close();
done(0);
