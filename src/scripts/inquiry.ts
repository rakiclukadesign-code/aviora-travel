// Forme: brza pretraga u hero-u (prebacuje vrednosti u glavnu formu) i glavna forma za upit (slanje bez reload-a).

const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);

type Fields = Record<string, string>;
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_PHONE = /^[+0-9][0-9 ()/.-]{5,24}$/;
const TIPOVI = ['Avio karta', 'Low cost let', 'Individualno putovanje', 'Putno osiguranje', 'Red letenja', 'Ostalo'];
const KLASE = ['Ekonomska', 'Premium ekonomska', 'Biznis'];

/** Ista pravila kao na serveru (functions/_lib/validate.ts). Server je izvor istine. */
export function validate(v: Fields): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.name || v.name.trim().length < 2) e.name = 'Unesite ime i prezime.';
  if (!RE_PHONE.test((v.phone ?? '').trim())) e.phone = 'Unesite ispravan broj telefona, npr. 011 400 86 22.';
  if (!RE_EMAIL.test((v.email ?? '').trim())) e.email = 'Unesite ispravnu e-mail adresu.';
  if (!TIPOVI.includes(v.type)) e.type = 'Izaberite vrstu upita.';
  const pax = Number(v.pax);
  if (!Number.isInteger(pax) || pax < 1 || pax > 99) e.pax = 'Broj putnika mora biti između 1 i 99.';
  if (v.cls && !KLASE.includes(v.cls)) e.cls = 'Izaberite klasu sa liste.';
  for (const k of ['d1', 'd2'] as const) if (v[k] && !/^\d{4}-\d{2}-\d{2}$/.test(v[k])) e[k] = 'Unesite ispravan datum.';
  if (!e.d1 && !e.d2 && v.d1 && v.d2 && v.d2 < v.d1) e.d2 = 'Datum povratka ne može biti pre datuma polaska.';
  if ((v.from ?? '').length > 60) e.from = 'Najviše 60 karaktera.';
  if ((v.to ?? '').length > 60) e.to = 'Najviše 60 karaktera.';
  if ((v.msg ?? '').length > 2000) e.msg = 'Poruka može imati najviše 2000 karaktera.';
  if (v.consent !== 'true') e.consent = 'Saglasnost je obavezna da bismo obradili upit.';
  return e;
}

function scrollToInquiry(focusSelector = '#f-name') {
  const form = $('#upit');
  if (!form) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => $<HTMLElement>(focusSelector)?.focus({ preventScroll: true }), reduce ? 0 : 500);
}

function setField(form: HTMLFormElement, name: string, value: string) {
  const el = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
  if (el && value) el.value = value;
}

export function initInquiry() {
  const form = $<HTMLFormElement>('#inq');
  if (!form) return;
  const status = $<HTMLElement>('#inq-status')!;
  const submit = $<HTMLButtonElement>('.form__submit', form)!;
  const label = $<HTMLElement>('[data-label]', submit)!;
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayIso = today.toISOString().slice(0, 10);
  for (const n of ['d1', 'd2']) ($(`[name=${n}]`, form) as HTMLInputElement).min = todayIso;

  // --- Turnstile: učitaj tek kad forma bude blizu ekrana (štedi početno učitavanje) ---
  const siteKey = form.dataset.sitekey;
  if (siteKey) {
    const io = new IntersectionObserver((en) => {
      if (en.some((x) => x.isIntersecting)) {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.async = true; s.defer = true;
        document.head.appendChild(s); io.disconnect();
      }
    }, { rootMargin: '600px' });
    io.observe(form);
  }

  // --- Brza pretraga (hero): ne šalje mejl, prebacuje vrednosti u glavnu formu ---
  const quick = $<HTMLFormElement>('#quick');
  if (quick) {
    const d1 = quick.elements.namedItem('d1') as HTMLInputElement, d2 = quick.elements.namedItem('d2') as HTMLInputElement;
    d1.min = d2.min = todayIso;
    const oneWay = () => (quick.querySelector<HTMLInputElement>('[name=type]:checked')?.value === 'U jednom pravcu');
    const syncReturn = () => { d2.disabled = oneWay(); if (d2.disabled) d2.value = ''; };
    quick.querySelectorAll('[name=type]').forEach((r) => r.addEventListener('change', syncReturn));
    d1.addEventListener('change', () => { d2.min = d1.value || todayIso; });
    quick.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(quick);
      setField(form, 'type', 'Avio karta');
      setField(form, 'from', String(f.get('from') ?? '').trim());
      setField(form, 'to', String(f.get('to') ?? '').trim());
      setField(form, 'd1', String(f.get('d1') ?? ''));
      setField(form, 'd2', oneWay() ? '' : String(f.get('d2') ?? ''));
      const msg = form.elements.namedItem('msg') as HTMLTextAreaElement;
      if (oneWay() && !msg.value) msg.value = 'Let u jednom pravcu.';
      scrollToInquiry('#f-name');
    });
  }

  // --- Dugmad sa data-inquiry-type / data-dest otvaraju formu sa popunjenim poljima ---
  document.querySelectorAll<HTMLElement>('[data-inquiry-type], [data-dest]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (a.dataset.inquiryType) setField(form, 'type', a.dataset.inquiryType);
      if (a.dataset.dest) setField(form, 'to', a.dataset.dest);
      history.replaceState(null, '', '#upit');
      scrollToInquiry('#f-name');
    })
  );

  // --- Greške povezane sa poljem (aria-describedby već postoji u markupu) ---
  const showErrors = (errs: Record<string, string>) => {
    form.querySelectorAll<HTMLElement>('.err').forEach((p) => (p.textContent = ''));
    form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    let first: HTMLElement | null = null;
    for (const [k, msg] of Object.entries(errs)) {
      const p = $(`#e-${k}`); if (p) p.textContent = msg;
      const input = form.elements.namedItem(k === 'consent' ? 'consent' : k) as HTMLElement | null;
      input?.setAttribute('aria-invalid', 'true');
      first ??= input;
    }
    first?.focus();
  };
  const setStatus = (state: 'ok' | 'error' | '', text = '') => {
    status.hidden = !state; status.dataset.state = state; status.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('');
    const fd = new FormData(form);
    const values: Fields = {};
    fd.forEach((v, k) => (values[k] = String(v)));
    values.consent = (form.elements.namedItem('consent') as HTMLInputElement).checked ? 'true' : 'false';
    const errs = validate(values);
    showErrors(errs);
    if (Object.keys(errs).length) return;

    submit.disabled = true; label.textContent = 'Šalje se…';
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, turnstile: values['cf-turnstile-response'] ?? '' }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus('ok', 'Hvala! Vaš upit je primljen. Poslali smo vam potvrdu na e-mail, a naš savetnik će vas uskoro kontaktirati. Možete nas pozvati i na 011 400 86 22.');
        form.reset();
        (window as any).turnstile?.reset?.();
      } else if (data.errors) {
        showErrors(data.errors);
        setStatus('error', 'Proverite označena polja i pokušajte ponovo.');
      } else {
        setStatus('error', data.message || 'Upit trenutno nije moguće poslati. Pokušajte ponovo ili nas pozovite na 011 400 86 22.');
        (window as any).turnstile?.reset?.();
      }
    } catch {
      setStatus('error', 'Nema veze sa serverom. Proverite internet i pokušajte ponovo, ili nas pozovite na 011 400 86 22.');
    } finally {
      submit.disabled = false; label.textContent = 'Pošalji upit';
    }
  });
}
