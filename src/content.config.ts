// Content collection "ponude": svaka destinacija je poseban .md fajl u src/content/ponude/.
// Klijent ih menja kroz Pages CMS (vidi .pages.yml), nikad kroz kod komponenti.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const REGIONI = ['Evropa', 'Bliski istok', 'Afrika', 'Azija', 'Amerika', 'Okeanija'] as const;

const ponude = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ponude' }),
  schema: ({ image }) =>
    z.object({
      grad: z.string().min(1).max(30),
      region: z.enum(REGIONI),
      kratakOpis: z.string().min(1).max(90),
      slika: image().optional(),          // bez slike kartica ima čist tipografski prikaz
      cenaOd: z.number().positive().optional(), // EUR
      vaziDo: z.coerce.date(),
      prikazi: z.boolean().default(true),
      redosled: z.number().default(100),
    }),
});

export const collections = { ponude };
