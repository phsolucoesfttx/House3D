// Sessão do painel: cookie assinado com HMAC (funciona no proxy e no servidor).
export const COOKIE = 'house3d_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmac(data) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('Defina SESSION_SECRET com pelo menos 32 caracteres.');
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return { value: `${exp}.${await hmac(String(exp))}`, maxAge: MAX_AGE };
}

export async function verifySession(value) {
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  try {
    const expected = await hmac(exp);
    if (expected.length !== sig.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
  } catch { return false; }
}

export async function checkPassword(input) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return false;
  // compara os HMACs para não vazar tempo de comparação
  return (await hmac('pw:' + input)) === (await hmac('pw:' + pass));
}
