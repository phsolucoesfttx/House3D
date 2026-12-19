// Cálculo de frete. Usa a API oficial dos Correios quando as credenciais
// do contrato estão configuradas; sem elas, devolve uma estimativa.
import { onlyDigits } from './store';

const env = k => process.env[k]?.trim() || '';
const TOKEN_URL = () => env('CORREIOS_TOKEN_URL') || 'https://api.correios.com.br/token/v1/autentica/cartaopostagem';
const PRECO_URL = () => env('CORREIOS_PRECO_URL') || 'https://api.correios.com.br/preco/v1';
const PRAZO_URL = () => env('CORREIOS_PRAZO_URL') || 'https://api.correios.com.br/prazo/v1';

export const hasCorreios = () => Boolean(env('CORREIOS_USUARIO') && env('CORREIOS_CODIGO_ACESSO') && env('CORREIOS_CARTAO_POSTAGEM'));

const services = () => [
  { code: env('CORREIOS_PAC') || '03298', name: 'PAC' },
  { code: env('CORREIOS_SEDEX') || '03220', name: 'SEDEX' }
];

// Monta uma caixa única com os itens: soma o peso, empilha as alturas
// e respeita as medidas mínimas e máximas dos Correios.
export function buildPackage(lines) {
  let weight = 0, length = 0, width = 0, height = 0;
  for (const { product: p, qty } of lines) {
    weight += p.weight_g * qty;
    length = Math.max(length, p.length_cm);
    width = Math.max(width, p.width_cm);
    height += p.height_cm * qty;
  }
  const clamp = (v, min, max) => Math.min(Math.max(Math.ceil(v), min), max);
  return {
    weight: Math.max(weight, 100),
    length: clamp(length, 16, 100),
    width: clamp(width, 11, 100),
    height: clamp(height, 2, 100)
  };
}

let cachedToken = null; // { token, exp }
async function getToken() {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.token;
  const basic = Buffer.from(`${env('CORREIOS_USUARIO')}:${env('CORREIOS_CODIGO_ACESSO')}`).toString('base64');
  const body = { numero: env('CORREIOS_CARTAO_POSTAGEM') };
  if (env('CORREIOS_CONTRATO')) body.contrato = env('CORREIOS_CONTRATO');
  if (env('CORREIOS_DR')) body.dr = Number(env('CORREIOS_DR'));
  const res = await fetch(TOKEN_URL(), {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store'
  });
  if (!res.ok) throw new Error(`Correios recusou a autenticação (HTTP ${res.status}).`);
  const data = await res.json();
  const exp = data.expiraEm ? Date.parse(data.expiraEm) : Date.now() + 30 * 60_000;
  cachedToken = { token: data.token, exp: Number.isFinite(exp) ? exp : Date.now() + 30 * 60_000 };
  return cachedToken.token;
}

const toCents = v => Math.round(Number(String(v).replace(/\./g, '').replace(',', '.')) * 100);

async function correiosQuote(cepOrigem, cepDestino, pkg) {
  const token = await getToken();
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
  return Promise.all(services().map(async s => {
    const q = new URLSearchParams({
      cepOrigem, cepDestino, psObjeto: String(pkg.weight), tpObjeto: '2',
      comprimento: String(pkg.length), largura: String(pkg.width), altura: String(pkg.height)
    });
    if (env('CORREIOS_CONTRATO')) q.set('nuContrato', env('CORREIOS_CONTRATO'));
    if (env('CORREIOS_DR')) q.set('nuDR', env('CORREIOS_DR'));
    const [preco, prazo] = await Promise.all([
      fetch(`${PRECO_URL()}/nacional/${s.code}?${q}`, { headers, cache: 'no-store' }).then(r => r.json()),
      fetch(`${PRAZO_URL()}/nacional/${s.code}?cepOrigem=${cepOrigem}&cepDestino=${cepDestino}`, { headers, cache: 'no-store' })
        .then(r => r.json()).catch(() => ({}))
    ]);
    if (preco.txErro || preco.pcFinal == null) return { ...s, error: preco.txErro || preco.msgs?.[0] || 'Serviço indisponível para este CEP.' };
    return { ...s, price: toCents(preco.pcFinal), days: Number(prazo.prazoEntrega) || null };
  }));
}

// Estimativa simples para quando não há contrato configurado.
function estimate(cepOrigem, cepDestino, pkg) {
  const cubic = (pkg.length * pkg.width * pkg.height) / 6; // peso cúbico em gramas
  const kg = Math.max(pkg.weight, cubic) / 1000;
  const sameState = cepOrigem.slice(0, 2) === cepDestino.slice(0, 2);
  const sameRegion = cepOrigem[0] === cepDestino[0];
  const factor = sameState ? 1 : sameRegion ? 1.35 : 1.8;
  const pac = Math.round((1990 + Math.max(0, Math.ceil(kg) - 1) * 650) * factor);
  return [
    { code: 'PAC', name: 'PAC', price: pac, days: sameState ? 4 : sameRegion ? 6 : 9 },
    { code: 'SEDEX', name: 'SEDEX', price: Math.round(pac * 1.7), days: sameState ? 1 : sameRegion ? 2 : 4 }
  ];
}

export async function quoteShipping({ cep, lines, subtotal }) {
  const cepDestino = onlyDigits(cep);
  if (cepDestino.length !== 8) throw new Error('Informe um CEP com 8 dígitos.');
  const cepOrigem = onlyDigits(env('CEP_ORIGEM') || '01001000');
  const pkg = buildPackage(lines);

  let options, source = 'estimativa';
  if (hasCorreios()) {
    try {
      options = await correiosQuote(cepOrigem, cepDestino, pkg);
      source = 'correios';
    } catch (e) {
      console.error('Frete Correios:', e);
      options = estimate(cepOrigem, cepDestino, pkg);
    }
  } else {
    options = estimate(cepOrigem, cepDestino, pkg);
  }

  const freeAbove = Math.round(Number(env('FRETE_GRATIS_ACIMA') || 0) * 100);
  if (freeAbove > 0 && subtotal >= freeAbove) {
    options = options.map(o => (o.name === 'PAC' && o.price != null ? { ...o, original: o.price, price: 0 } : o));
  }
  return { source, package: pkg, options: options.filter(o => o.price != null || o.error) };
}
