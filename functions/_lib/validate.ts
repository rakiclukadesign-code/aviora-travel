// Serverska validacija upita. Pravila su ista kao u src/scripts/inquiry.ts (browser je samo pomoć).
export const TIPOVI = ['Avio karta', 'Low cost let', 'Individualno putovanje', 'Putno osiguranje', 'Red letenja', 'Ostalo'] as const;
export const KLASE = ['Ekonomska', 'Premium ekonomska', 'Biznis'] as const;

export interface Inquiry {
  name: string; phone: string; email: string; type: string;
  from: string; to: string; d1: string; d2: string;
  pax: number; cls: string; msg: string;
}

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_PHONE = /^[+0-9][0-9 ()/.-]{5,24}$/;
const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const validDate = (s: string) => RE_DATE.test(s) && !Number.isNaN(Date.parse(s));

export function validateInquiry(raw: Record<string, unknown>): { ok: true; data: Inquiry } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = str(raw.name), phone = str(raw.phone), email = str(raw.email), type = str(raw.type);
  const from = str(raw.from), to = str(raw.to), d1 = str(raw.d1), d2 = str(raw.d2);
  const cls = str(raw.cls) || 'Ekonomska', msg = str(raw.msg);
  const pax = Number(raw.pax);

  if (name.length < 2 || name.length > 80) errors.name = 'Unesite ime i prezime (2 do 80 karaktera).';
  if (!RE_PHONE.test(phone)) errors.phone = 'Unesite ispravan broj telefona.';
  if (email.length > 120 || !RE_EMAIL.test(email)) errors.email = 'Unesite ispravnu e-mail adresu.';
  if (!(TIPOVI as readonly string[]).includes(type)) errors.type = 'Izaberite vrstu upita.';
  if (!Number.isInteger(pax) || pax < 1 || pax > 99) errors.pax = 'Broj putnika mora biti između 1 i 99.';
  if (!(KLASE as readonly string[]).includes(cls)) errors.cls = 'Izaberite klasu sa liste.';
  if (from.length > 60) errors.from = 'Najviše 60 karaktera.';
  if (to.length > 60) errors.to = 'Najviše 60 karaktera.';
  if (d1 && !validDate(d1)) errors.d1 = 'Unesite ispravan datum.';
  if (d2 && !validDate(d2)) errors.d2 = 'Unesite ispravan datum.';
  if (!errors.d1 && !errors.d2 && d1 && d2 && d2 < d1) errors.d2 = 'Datum povratka ne može biti pre datuma polaska.';
  if (msg.length > 2000) errors.msg = 'Poruka može imati najviše 2000 karaktera.';
  if (raw.consent !== 'true' && raw.consent !== true) errors.consent = 'Saglasnost je obavezna.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, phone, email, type, from, to, d1, d2, pax, cls, msg } };
}
