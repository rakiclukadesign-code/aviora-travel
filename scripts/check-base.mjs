// Provera build-a sa base putanjom (GitHub Pages): sve mora da se učita iz /aviora-travel/. Zahteva server na :4398.
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
await p.goto('http://localhost:4398/aviora-travel/'); await p.waitForTimeout(1500);
console.log('bad responses:', bad);
console.log('font loaded:', await p.evaluate(() => document.fonts.check('800 20px "Noto Sans"')));
console.log('preview note:', await p.$$eval('.status[data-state=error]', e => e.map(x => x.textContent.slice(0, 30))));
await p.click('footer a[href$="politika-privatnosti"]'); await p.waitForTimeout(600);
console.log('privacy page:', p.url(), await p.textContent('h1'));
await b.close();
