// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Pretpostavka: domen avioratravel.rs (isti kao e-mail). Zameniti kad klijent potvrdi.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://avioratravel.rs',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
