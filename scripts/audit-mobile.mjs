// Audit mobilnog prikaza: horizontalni overflow, elementi van ekrana, male tap mete, tekst koji curi iz roditelja.
// Upotreba: node scripts/audit-mobile.mjs  (astro preview na :4321). Slike idu u shots/m-<sirina>-<n>.png
import { chromium } from 'playwright';
const widths = [320, 360, 375, 390, 414, 768];
const b = await chromium.launch();
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 768 });
  const p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
  await p.goto('http://localhost:4321/');
  await p.evaluate(() => document.querySelectorAll('[data-reveal],[data-reveal-arc]').forEach(e => e.classList.add('is-in')));
  // prođi kroz stranicu da se učitaju lazy slike
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 500) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(60); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900);
  const res = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth, out = { overflow: document.documentElement.scrollWidth - vw, wide: [], small: [], clipped: [] };
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      if (el.closest('.globe-lines, .hero__art, .skip-link, svg') && !el.matches('svg')) continue;
      if (el.closest('.hp')) continue;
      if ((r.right > vw + 1 || r.left < -1) && !el.closest('.globe-lines, .hero__art, .card__globe, .hero__img, picture, .osiguranje svg')) out.wide.push(`${el.tagName}.${(el.className?.baseVal ?? el.className).toString().slice(0, 30)} ${Math.round(r.left)}..${Math.round(r.right)}`);
      if (el.matches('a, button, input:not([type=hidden]), select, textarea, summary') && !el.closest('.hp') && (r.height < 44 || r.width < 44) && !el.matches('input[type=radio], input[type=checkbox]')) {
        // linkovi u toku teksta se ne računaju
        const inline = cs.display === 'inline'; if (!inline) out.small.push(`${el.tagName}.${el.className.toString().slice(0, 24)} "${(el.textContent || '').trim().slice(0, 18)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX === 'visible' && el.children.length === 0 && el.clientWidth) out.clipped.push(`${el.tagName}.${el.className.toString().slice(0, 24)}`);
    }
    return out;
  });
  console.log(`\n== ${w}px overflow=${res.overflow}`); if (res.wide.length) console.log(' wide:', [...new Set(res.wide)].slice(0, 12)); if (res.small.length) console.log(' small:', [...new Set(res.small)].slice(0, 14)); if (res.clipped.length) console.log(' clipped:', [...new Set(res.clipped)].slice(0, 8));
  if ([375, 320].includes(w)) {
    const h = await p.evaluate(() => document.documentElement.scrollHeight); let n = 0;
    for (let y = 0; y < h; y += 1500) { await p.screenshot({ path: `shots/m-${w}-${String(n++).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(1500, h - y) } }); }
    console.log(' slices:', n, 'height', h);
  }
  if (w === 375 || w === 320) { await p.click('[data-burger]'); await p.waitForTimeout(300); await p.screenshot({ path: `shots/m-${w}-menu.png` }); await p.click('[data-sub-btn]'); await p.waitForTimeout(200); await p.screenshot({ path: `shots/m-${w}-menu2.png` }); }
  await ctx.close();
}
await b.close();
