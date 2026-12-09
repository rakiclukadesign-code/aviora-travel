// Playwright screenshotovi. Upotreba: node scripts/shots.mjs <ime> [preloader]
// Zahteva pokrenut `astro preview` na :4321.
import { chromium } from 'playwright';
const name = process.argv[2] || 'hero';
const withPre = process.argv[3] === 'preloader';
const sizes = [[375, 812], [768, 1024], [1024, 768], [1440, 900]];
const b = await chromium.launch();
for (const [w, h] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:4321/');
  if (withPre) { await p.waitForTimeout(700); await p.screenshot({ path: `shots/${name}-pre-a-${w}.png` }); await p.waitForTimeout(900); await p.screenshot({ path: `shots/${name}-pre-b-${w}.png` }); }
  await p.waitForFunction(() => !document.documentElement.classList.contains('pre'), null, { timeout: 6000 });
  await p.waitForTimeout(2800);
  await p.screenshot({ path: `shots/${name}-${w}.png` });
  console.log(w, 'errors:', errs);
  await ctx.close();
}
await b.close();
