// Renders the sample posters to PNG: node tools/posters/render.mjs <outDir> [aa] [ids]
// (dev server must be running)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const aa = process.argv[3] || '4';
const ids = (process.argv[4] || '0,1,2,3,4,5,6,7,8,9,10,11,12,13').split(',');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new',
  '--remote-debugging-port=9378', `--user-data-dir=${out}/profile`, '--window-size=1080,1350', '--hide-scrollbars', 'about:blank']);
let tab;
for (let i = 0; i < 40 && !tab; i++) {
  await wait(500);
  try { tab = (await (await fetch('http://127.0.0.1:9378/json')).json()).find((x) => x.type === 'page'); } catch { /* starting */ }
}
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0; const pending = {};
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) pending[d.id](d.result || d);
  else if (d.method === 'Runtime.exceptionThrown') console.log('ERROR', d.params.exceptionDetails.exception?.description);
};
const cmd = (method, params = {}) => new Promise((r) => { pending[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await cmd('Runtime.enable'); await cmd('Page.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1350, deviceScaleFactor: 1, mobile: false });
for (const k of ids) {
  const t0 = Date.now();
  await cmd('Page.navigate', { url: `http://localhost:5173/tools/posters/render.html?id=${k}&aa=${aa}` });
  let ok = false;
  for (let i = 0; i < 400 && !ok; i++) { await wait(250); ok = (await cmd('Runtime.evaluate', { expression: 'window.DONE===1' })).result?.value; }
  const shot = await cmd('Page.captureScreenshot');
  fs.writeFileSync(`${out}/${k}.png`, Buffer.from(shot.data, 'base64'));
  console.log(k, ok ? 'ok' : 'TIMEOUT', `${Date.now() - t0}ms`);
}
ws.close(); chrome.kill();
