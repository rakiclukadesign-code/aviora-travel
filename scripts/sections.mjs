// Screenshot svake sekcije na 375 i 1440. Upotreba: node scripts/sections.mjs [id ...]  (astro preview na :4321)
import { chromium } from 'playwright';
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['avio-karte', 'low-cost', 'putovanja', 'osiguranje', 'promo', 'red-letenja', 'upit', 'kontakt'];
const b = await chromium.launch();
for (const [w, h] of [[375, 812], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
  await p.goto('http://localhost:4321/');
  // pokreni reveal za sve
  await p.evaluate(() => document.querySelectorAll('[data-reveal],[data-reveal-arc]').forEach(e => e.classList.add('is-in')));
  await p.waitForTimeout(2200);
  for (const id of ids) {
    const el = await p.$(`#${id}`); if (!el) { console.log('missing', id); continue; }
    await el.screenshot({ path: `shots/${id}-${w}.png` });
  }
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(w, 'overflow-x:', overflow, 'errors:', errs);
  await p.screenshot({ path: `shots/footer-${w}.png`, clip: undefined });
}
await b.close();
