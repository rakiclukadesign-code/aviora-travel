// Lighthouse preko Playwright Chromium-a (remote debugging). Upotreba: node scripts/lighthouse.mjs <url> <izlaz.json> [mobile|desktop]
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
const [url, out, form = 'mobile'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--remote-debugging-port=9333'] });
const args = ['--yes', 'lighthouse', url, '--port=9333', '--quiet', '--output=json', `--output-path=${out}`, '--only-categories=performance,accessibility,best-practices,seo'];
if (form === 'desktop') args.push('--preset=desktop');
const r = spawnSync('npx', args, { stdio: 'inherit', shell: true });
await b.close(); process.exit(r.status ?? 0);
