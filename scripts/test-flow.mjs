// Provera tokova formi u browseru (astro preview na :4321): brza pretraga, upit za cenu, validacija, slanje (mock API).
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.addInitScript(() => sessionStorage.setItem('aviora-pre', '1'));
let posted = null;
await p.route('**/api/upit', async r => { posted = JSON.parse(r.request().postData()); await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
await p.goto('http://localhost:4321/');
// 1) brza pretraga
await p.fill('#quick [name=from]', 'Beograd'); await p.fill('#quick [name=to]', 'Lisabon'); await p.fill('#quick [name=d1]', '2027-05-10');
await p.check('#quick [value="U jednom pravcu"]', { force: true });
await p.click('#quick .quick__submit'); await p.waitForTimeout(900);
console.log('quick ->', await p.evaluate(() => ({ to: document.querySelector('#f-to').value, d1: document.querySelector('#f-d1').value, msg: document.querySelector('#f-msg').value, focus: document.activeElement.id })));
// 2) upit za cenu
await p.evaluate(() => scrollTo(0, 0));
await p.click('.card[data-region="Amerika"] .card__cta'); await p.waitForTimeout(900);
console.log('promo ->', await p.evaluate(() => ({ to: document.querySelector('#f-to').value, type: document.querySelector('#f-type').value })));
// 3) validacija
await p.click('.form__submit'); 
console.log('errors ->', await p.$$eval('.err', els => els.filter(e => e.textContent).map(e => e.id)), 'focus:', await p.evaluate(() => document.activeElement.id));
// 4) uspešno slanje
await p.fill('#f-name', 'Marko Marković'); await p.fill('#f-phone', '011 400 86 22'); await p.fill('#f-email', 'marko@example.com'); await p.check('#f-consent');
await p.click('.form__submit'); await p.waitForSelector('#inq-status:not([hidden])');
console.log('status ->', await p.textContent('#inq-status'), '| payload keys:', Object.keys(posted).join(','));
// 5) filter regiona
await p.click('[data-filter] [data-region="Evropa"]');
console.log('visible after Evropa ->', await p.$$eval('.card:not([hidden])', e => e.length));
// 6) istekla ponuda se sakriva na klijentu
await p.evaluate(() => { document.querySelector('.card').dataset.validTo = '2020-01-01'; });
await p.click('[data-filter] [data-region="*"]');
console.log('visible all (1 expired) ->', await p.$$eval('.card:not([hidden])', e => e.length));
// 7) meni tastatura
await p.focus('[data-sub-btn]'); await p.keyboard.press('Enter');
console.log('submenu expanded ->', await p.getAttribute('[data-sub-btn]', 'aria-expanded')); await p.keyboard.press('Escape');
console.log('after Esc ->', await p.getAttribute('[data-sub-btn]', 'aria-expanded'), 'pageerrors:', errs);
await b.close();
