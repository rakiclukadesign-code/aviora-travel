// Cloudflare Pages Function: POST /api/upit
// 1) honeypot  2) validacija na serveru  3) Turnstile  4) dva mejla preko Resend-a  5) JSON odgovor
import { validateInquiry } from '../_lib/validate';
import { agencyMail, customerMail } from '../_lib/mail';

interface Env {
  RESEND_API_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  MAIL_FROM: string;
  MAIL_TO: string;
}
// Minimalni tip za Pages Functions (da ne zavisimo od @cloudflare/workers-types)
type Ctx = { request: Request; env: Env };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function verifyTurnstile(token: string, secret: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret); body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const out = (await res.json()) as { success?: boolean };
  return out.success === true;
}

async function sendMail(env: Env, payload: { to: string; subject: string; html: string; reply_to?: string }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [payload.to], subject: payload.subject, html: payload.html, ...(payload.reply_to ? { reply_to: payload.reply_to } : {}) }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  let raw: Record<string, unknown>;
  try { raw = await request.json(); } catch { return json({ ok: false, message: 'Neispravan zahtev.' }, 400); }
  if (typeof raw !== 'object' || raw === null) return json({ ok: false, message: 'Neispravan zahtev.' }, 400);

  // 1) Honeypot: botovi popunjavaju skriveno polje. Lažno "uspešno" da ne dobiju signal.
  if (typeof raw.website === 'string' && raw.website.trim() !== '') return json({ ok: true });

  // 2) Validacija
  const v = validateInquiry(raw);
  if (!v.ok) return json({ ok: false, errors: v.errors }, 422);

  // 3) Turnstile
  if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.MAIL_FROM || !env.MAIL_TO) {
    return json({ ok: false, message: 'Server nije podešen. Pozovite nas na 011 400 86 22.' }, 500);
  }
  const token = typeof raw.turnstile === 'string' ? raw.turnstile : '';
  if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, request.headers.get('CF-Connecting-IP')))) {
    return json({ ok: false, message: 'Provera nije uspela. Osvežite stranicu i pokušajte ponovo.' }, 403);
  }

  // 4) Mejlovi: agenciji (reply-to na korisnika) i potvrda korisniku
  try {
    const a = agencyMail(v.data);
    await sendMail(env, { to: env.MAIL_TO, subject: a.subject, html: a.html, reply_to: v.data.email });
    const c = customerMail(v.data);
    await sendMail(env, { to: v.data.email, subject: c.subject, html: c.html }).catch(() => { /* potvrda je sekundarna; upit je već stigao agenciji */ });
  } catch {
    return json({ ok: false, message: 'Slanje nije uspelo. Pokušajte ponovo ili nas pozovite na 011 400 86 22.' }, 502);
  }

  // 5) Odgovor
  return json({ ok: true });
};

// Sve ostale metode: 405
export const onRequest = async (): Promise<Response> => json({ ok: false, message: 'Metod nije dozvoljen.' }, 405);
