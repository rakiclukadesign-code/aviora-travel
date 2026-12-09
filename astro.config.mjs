// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Pretpostavka: domen avioratravel.rs (isti kao e-mail). Zameniti kad klijent potvrdi.
export default defineConfig({
  site: 'https://avioratravel.rs',
  output: 'static',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
