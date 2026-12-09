// Snima kadar preloadera na ~1.35 s (logo na pločici). Zahteva astro preview na :4321.
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4321/'); await p.waitForTimeout(1350);
await p.screenshot({ path: 'shots/pre-plate.png' }); await b.close();
