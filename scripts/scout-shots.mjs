#!/usr/bin/env node
/*
  scout-shots.mjs - READ-ONLY. Screenshots candidate reference sites (3 scroll positions each) and lays them
  out in contact sheets, so you can LOOK at every candidate before recommending it. Never clicks or submits.

  usage: node scout-shots.mjs <outDir> name=https://site.com name2=https://other.com ...
  best:  8 to 10 sites per run (about a minute). For more, start two runs at the same time with different outDirs.
  writes: <outDir>/<name>-0..2.jpg and <outDir>/sheet0.png, sheet1.png ... (4 sites per sheet)
  needs: Node 22+ and Chrome/Edge/Chromium (CHROME_PATH to override).
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [outArg, ...pairs] = process.argv.slice(2);
if (!outArg || !pairs.length) { console.error('usage: node scout-shots.mjs <outDir> name=url ...'); process.exit(1); }
const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });
const sites = pairs.map((p) => { const i = p.indexOf('='); return [p.slice(0, i).replace(/[^\w-]/g, ''), p.slice(i + 1)]; });
const bin = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge']
  .filter(Boolean).find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
if (!bin) { console.error('No Chrome/Edge/Chromium found. Set CHROME_PATH.'); process.exit(2); }

const port = 9500 + Math.floor(Math.random() * 300);
const chrome = spawn(bin, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'scout-'))}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (c) => { try { chrome.kill(); } catch {} process.exit(c); };
setTimeout(() => { console.error('Timed out after 90s: use fewer sites per run.'); done(5); }, 90000).unref();
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${port}/json`); break; } catch { await sleep(200); } }

async function tab() {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
  const send = (method, params = {}) => Promise.race([
    new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); }),
    sleep(20000).then(() => { throw new Error('timeout'); })]);
  return { send, close: async () => { ws.close(); await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`); } };
}
const ok = [];
async function shoot([name, url]) {
  let t;
  try {
    t = await tab();
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 0.5, mobile: false });
    const nav = await t.send('Page.navigate', { url });
    if (nav.errorText) throw new Error(nav.errorText);
    await sleep(6500);
    for (const k of [0, 1, 2]) {
      await t.send('Runtime.evaluate', { expression: `window.scrollTo(0,${k * 1000})` }); await sleep(1500);
      fs.writeFileSync(path.join(out, `${name}-${k}.jpg`), Buffer.from((await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 })).data, 'base64'));
    }
    const info = await t.send('Runtime.evaluate', { expression: 'document.title', returnByValue: true });
    ok.push(name); console.log('ok  ', name, '|', info.result.value);
  } catch (e) { console.log('FAIL', name, e.message); }
  if (t) await t.close().catch(() => {});
}
const queue = [...sites];
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await shoot(queue.shift()); }));

const good = sites.map((s) => s[0]).filter((n) => ok.includes(n));
for (let s = 0; s * 4 < good.length; s++) {
  const rows = good.slice(s * 4, s * 4 + 4);
  const html = path.join(out, `sheet${s}.html`);
  fs.writeFileSync(html, rows.map((n) => `<div style="display:flex;gap:6px;margin:0 0 6px"><b style="width:80px;font:14px sans-serif">${n}</b>${[0, 1, 2].map((k) => `<img width=600 src="${n}-${k}.jpg">`).join('')}</div>`).join(''));
  const t = await tab();
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: rows.length * 382 + 16, deviceScaleFactor: 1, mobile: false });
  await t.send('Page.navigate', { url: pathToFileURL(html).href }); await sleep(1000);
  fs.writeFileSync(path.join(out, `sheet${s}.png`), Buffer.from((await t.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await t.close();
}
console.log(`${good.length}/${sites.length} captured -> ${out}`);
done(0);
