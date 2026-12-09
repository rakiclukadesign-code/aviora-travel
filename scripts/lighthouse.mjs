// Lighthouse sa Playwright Chromium-om pokrenutim ručno (remote debugging).
// Upotreba: node scripts/lighthouse.mjs <url> <izlaz.json> [mobile|desktop]
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, out, form = 'mobile'] = process.argv.slice(2);
const chrome = spawn(process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'lh-'))}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 3000));
const args = ['--yes', 'lighthouse', url, '--port=9333', '--quiet', '--output=json', `--output-path=${out}`, '--only-categories=performance,accessibility,best-practices,seo'];
if (form === 'desktop') args.push('--preset=desktop');
const r = spawnSync('npx', args, { stdio: 'inherit', shell: true, timeout: 200000 });
chrome.kill(); process.exit(r.status ?? 0);
