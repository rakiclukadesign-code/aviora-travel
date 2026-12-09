# Aviora Travel: sajt

Statički sajt na Astro-u (vanilla CSS, bez UI biblioteka), hosting na Cloudflare Pages, forma preko Cloudflare Pages Function, ponude se menjaju kroz Pages CMS.

## Pokretanje lokalno

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # izlaz u dist/
npm run preview      # pregled build-a
```

Forma (`/api/upit`) radi samo na Cloudflare-u ili kroz `wrangler pages dev dist` (vidi korak 3 ispod). Obični `npm run dev` služi za dizajn i sadržaj.

## Struktura

| Putanja | Šta je |
|---|---|
| `src/styles/tokens.css` | design tokeni (boje, tipografija, razmaci, oblici). Jedini izvor vrednosti |
| `src/components/` | sekcije stranice, header, preloader |
| `src/content/ponude/*.md` | promotivne ponude (jedna destinacija = jedan fajl), menja klijent kroz CMS |
| `src/data/red-letenja.json` | red letenja, menja klijent kroz CMS |
| `src/assets/` | logo i slike sekcija; `src/assets/ponude/` slike destinacija (CMS media folder) |
| `functions/api/upit.ts` | Pages Function za formu (validacija, honeypot, Turnstile, Resend) |
| `.pages.yml` | konfiguracija Pages CMS-a |
| `scripts/` | pomoćne skripte (screenshotovi, favicon, Lighthouse) |

## 1. Cloudflare Pages

1. Gurnuti repozitorijum na GitHub.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → izabrati repozitorijum.
3. Podešavanja build-a:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node verzija:** promenljiva `NODE_VERSION` = `22` (ili novija)
4. **Settings → Variables and Secrets** (za Production, a po potrebi i Preview):

| Promenljiva | Tip | Opis |
|---|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | tekst (koristi se pri build-u) | javni Turnstile site key |
| `TURNSTILE_SECRET_KEY` | **Secret** | Turnstile secret key |
| `RESEND_API_KEY` | **Secret** | Resend API ključ |
| `MAIL_FROM` | tekst | npr. `Aviora Travel <upit@avioratravel.rs>` (domen mora biti verifikovan u Resend-u) |
| `MAIL_TO` | tekst | adresa agencije koja prima upite, npr. `office@avioratravel.rs` |

5. Posle dodavanja `PUBLIC_TURNSTILE_SITE_KEY` pokrenuti novi deploy (vrednost se ugrađuje pri build-u).
6. **Custom domain:** Pages projekat → **Custom domains** → dodati `avioratravel.rs`. U `astro.config.mjs` (`site`) i `public/robots.txt` je pretpostavljen domen `avioratravel.rs`; promeniti ako je drugačiji.

Prave vrednosti se nikad ne commit-uju. Primeri su u `.env.example` i `.dev.vars.example`.

## 2. Cloudflare Turnstile

1. Dashboard → **Turnstile** → **Add widget**.
2. Domeni: `avioratravel.rs` (i `*.pages.dev` za pregled).
3. Mode: **Managed**.
4. Kopirati **Site key** u `PUBLIC_TURNSTILE_SITE_KEY`, a **Secret key** u `TURNSTILE_SECRET_KEY`.

Za lokalni test Cloudflare nudi test ključeve (site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`).

## 3. Resend (slanje mejlova)

1. Napraviti nalog na resend.com → **Domains** → **Add Domain** → `avioratravel.rs`.
2. U DNS-u domena dodati zapise koje Resend prikaže (SPF, DKIM, po želji DMARC) i sačekati status **Verified**.
3. **API Keys** → napraviti ključ sa pravom slanja → `RESEND_API_KEY`.
4. `MAIL_FROM` mora koristiti verifikovani domen.

Forma šalje dva mejla: agenciji (sa `reply-to` na mejl korisnika) i korisniku (potvrda prijema).

Lokalni test funkcije:

```bash
cp .dev.vars.example .dev.vars   # popuniti vrednosti
npm run build
npx wrangler pages dev dist
```

## 4. Pages CMS (klijent sam menja ponude)

1. Otvoriti https://app.pagescms.org i prijaviti se GitHub nalogom.
2. Dodati repozitorijum (Pages CMS čita `.pages.yml` iz root-a).
3. U meniju su dva dela:
   - **Promotivne ponude**: dodavanje, izmena i sakrivanje ponuda. Slike se okače u polju „Slika” i idu u `src/assets/ponude/`.
   - **Red letenja**: izmena redova tabele.
4. Svaka izmena se čuva kao commit u repozitorijumu, a Cloudflare Pages automatski pravi novi deploy. **Izmena se pojavi za 1-2 minuta.**

Pravila ponuda:
- Ponuda se ne prikazuje ako je `prikazi` isključeno ili je prošao datum „Važi do”.
- Filtriranje je i pri build-u i u browseru (mali JS), pa istekla ponuda nestaje i bez novog deploy-a.
- Bez slike kartica se prikazuje kao čist tipografski prikaz.
- Cena (`cenaOd`, EUR) je opciona; ako je prazna, ne prikazuje se.

## 5. Logo

Sada se koristi `src/assets/logo.png`. Logo je taman, pa u preloaderu i footeru stoji na beloj pločici. Kad stigne `logo.svg`:
- zameniti `<Image>` u `.pl__logo` (`src/components/Preloader.astro`) inline SVG-om (putanje dobijaju klasu `pl__path` i iscrtavaju se),
- po želji napraviti svetlu varijantu loga i ukloniti belu pločicu.

## Provere

```bash
npm run build && npx astro preview --port 4321 &
node scripts/sections.mjs      # screenshotovi sekcija (375 i 1440) u shots/
node scripts/test-flow.mjs     # test formi, filtera, menija
node scripts/lighthouse.mjs http://localhost:4321/ out.json mobile
```
