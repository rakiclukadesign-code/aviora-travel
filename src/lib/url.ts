// Putanje svesne "base" podešavanja (potrebno kad se sajt služi iz podfoldera, npr. GitHub Pages /aviora-travel/).
// Na Cloudflare Pages je base '/', pa ovo vraća iste putanje kao pre.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p = '') => `${base}/${p.replace(/^\//, '')}`;
