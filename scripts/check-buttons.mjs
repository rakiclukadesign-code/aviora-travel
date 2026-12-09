// Širine svih dugmadi (.btn) na više širina ekrana. Zahteva astro preview na :4321.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [375, 768, 1024, 1280, 1440]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
  await p.goto('http://localhost:4321/'); await p.waitForTimeout(800);
  const r = await p.$$eval('.btn', els => els.filter(e => e.getBoundingClientRect().width).map(e => `${e.textContent.trim().slice(0, 16)}=${Math.round(e.getBoundingClientRect().width)}`));
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(w, 'overflow', ov, '\n  ', r.join(' | '));
}
await b.close();
