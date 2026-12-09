// HTML mejlovi (srpski, latinica): bela pozadina, brend boje navy #0B2D5B i narandžasta #F0A02A.
import type { Inquiry } from './validate';

const NAVY = '#0B2D5B', ORANGE = '#F0A02A', INK = '#13233D', MUTED = '#5B6B82', LINE = '#D8E2EE';
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const fmtDate = (iso: string) => (iso ? iso.split('-').reverse().join('.') + '.' : '');

const shell = (title: string, inner: string) => `<!doctype html><html lang="sr-Latn"><body style="margin:0;background:#ffffff;font-family:'Segoe UI',Arial,sans-serif;color:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border:1px solid ${LINE};border-radius:16px;overflow:hidden;">
<tr><td style="background:${NAVY};padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:.02em;">Aviora Travel</td></tr>
<tr><td style="height:4px;background:${ORANGE};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px;"><h1 style="margin:0 0 16px;font-size:22px;color:${NAVY};">${title}</h1>${inner}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid ${LINE};font-size:12px;color:${MUTED};">Aviora Travel doo Beograd · TC City Passage, Obilićev venac 18, lok. 5.18 · 011 400 86 22</td></tr>
</table></td></tr></table></body></html>`;

const row = (k: string, v: string) => (v ? `<tr><td style="padding:8px 12px 8px 0;color:${MUTED};font-size:13px;vertical-align:top;white-space:nowrap;">${esc(k)}</td><td style="padding:8px 0;font-size:15px;font-weight:600;">${esc(v)}</td></tr>` : '');

export function agencyMail(d: Inquiry) {
  const rows = [
    row('Ime i prezime', d.name), row('Telefon', d.phone), row('E-mail', d.email), row('Vrsta upita', d.type),
    row('Polazak iz', d.from), row('Odredište', d.to), row('Datum polaska', fmtDate(d.d1)), row('Datum povratka', fmtDate(d.d2)),
    row('Broj putnika', String(d.pax)), row('Klasa', d.cls),
  ].join('');
  const msg = d.msg ? `<p style="margin:20px 0 4px;color:${MUTED};font-size:13px;">Poruka</p><p style="margin:0;font-size:15px;white-space:pre-wrap;border-left:3px solid ${ORANGE};padding-left:12px;">${esc(d.msg)}</p>` : '';
  return {
    subject: `Novi upit: ${d.type}${d.to ? ' · ' + d.to : ''} (${d.name})`,
    html: shell('Novi upit sa sajta', `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${rows}</table>${msg}<p style="margin:24px 0 0;font-size:13px;color:${MUTED};">Odgovor na ovaj mejl ide direktno na ${esc(d.email)}.</p>`),
  };
}

export function customerMail(d: Inquiry) {
  return {
    subject: 'Primili smo vaš upit | Aviora Travel',
    html: shell('Hvala na upitu!', `<p style="margin:0 0 12px;font-size:15px;line-height:1.55;">Poštovani/poštovana ${esc(d.name)},</p>
<p style="margin:0 0 12px;font-size:15px;line-height:1.55;">primili smo vaš upit (${esc(d.type)}${d.to ? ', ' + esc(d.to) : ''}). Naš savetnik će vas uskoro kontaktirati sa ponudom prilagođenom vašem putovanju.</p>
<p style="margin:0;font-size:15px;line-height:1.55;">Ako je hitno, pozovite nas na <strong>011 400 86 22</strong>.</p>`),
  };
}
