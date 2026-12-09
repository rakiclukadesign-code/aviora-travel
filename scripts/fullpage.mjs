// Cela stranica u isecima. node scripts/fullpage.mjs <sirina> <visina isecka>  -> shots/fp-<sirina>-NN.png
import { chromium } from 'playwright';
const [w = 1440, step = 1400] = process.argv.slice(2).map(Number);
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
await p.goto('http://localhost:4321/');
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => { scrollTo(0, 0); document.querySelectorAll('[data-reveal],[data-reveal-arc]').forEach(e => e.classList.add('is-in')); document.querySelector('.site-header').style.position = 'static'; });
await p.waitForTimeout(1500);
let n = 0; for (let y = 0; y < H; y += step) await p.screenshot({ path: `shots/fp-${w}-${String(n++).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(step, H - y) } });
console.log('height', H, 'slices', n, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close();
