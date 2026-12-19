// Ilustração usada quando o produto ainda não tem foto.
const safe = c => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#ff6a13');

const art = {
  filamento: c => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#d0d5dd"/><circle cx="50" cy="50" r="38" fill="${c}"/><circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/><circle cx="50" cy="50" r="22" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2"/><circle cx="50" cy="50" r="14" fill="#e4e7ec"/><circle cx="50" cy="50" r="7" fill="#98a2b3"/></svg>`,
  impressora: c => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="8" width="72" height="84" rx="8" fill="#1d2939"/><rect x="21" y="16" width="58" height="56" rx="4" fill="#e4e7ec"/><rect x="28" y="22" width="44" height="5" rx="2.5" fill="#667085"/><rect x="45" y="27" width="10" height="8" fill="${c}"/><path d="M38 66h24l-4-22H42z" fill="${c}"/><rect x="26" y="66" width="48" height="4" rx="2" fill="#98a2b3"/><circle cx="76" cy="82" r="3.5" fill="${c}"/></svg>`,
  resina: c => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="30" y="8" width="40" height="12" rx="3" fill="#1d2939"/><path d="M26 24h48l4 8v54a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6V32z" fill="${c}"/><rect x="30" y="44" width="40" height="26" rx="4" fill="#fff" opacity=".9"/><rect x="36" y="52" width="28" height="4" rx="2" fill="#98a2b3"/><rect x="36" y="60" width="18" height="4" rx="2" fill="#d0d5dd"/></svg>`,
  peca: c => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10l8 6 10-2 4 9 9 4-2 10 6 8-6 8 2 10-9 4-4 9-10-2-8 6-8-6-10 2-4-9-9-4 2-10-6-8 6-8-2-10 9-4 4-9 10 2z" fill="${c}"/><circle cx="50" cy="50" r="16" fill="#f5f6f8"/><circle cx="50" cy="50" r="7" fill="#1d2939"/></svg>`,
  atacado: c => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10 88 30v40L50 90 12 70V30z" fill="#c2a27a"/><path d="M50 10 88 30 50 50 12 30z" fill="#dcc29e"/><path d="M50 50v40" stroke="#a5865f" stroke-width="2"/><circle cx="34" cy="62" r="9" fill="${c}"/><circle cx="66" cy="62" r="9" fill="${c}" opacity=".75"/><text x="50" y="36" font-size="9" text-anchor="middle" font-weight="700" fill="#6b4f2c" font-family="system-ui">x10</text></svg>`
};

export const productArt = (category, color) => (art[category] || art.filamento)(safe(color));
