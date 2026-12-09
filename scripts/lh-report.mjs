// Ispis Lighthouse rezultata iz JSON-a: node scripts/lh-report.mjs <fajl.json>
import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const c of Object.values(r.categories)) console.log(c.title, Math.round(c.score * 100));
const a = r.audits;
for (const k of ['first-contentful-paint', 'largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time']) console.log(k, a[k].displayValue);
for (const [k, v] of Object.entries(a)) if (v.score !== null && v.score < 0.9 && !['informative', 'notApplicable', 'manual'].includes(v.scoreDisplayMode)) console.log('FAIL', k, v.score, v.displayValue || '');
