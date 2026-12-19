// Configurações e utilitários usados no servidor e no navegador.
export const CATEGORIES = [
  { id: 'impressora', label: 'Impressoras 3D' },
  { id: 'filamento', label: 'Filamentos' },
  { id: 'resina', label: 'Resinas' },
  { id: 'peca', label: 'Peças e acessórios' },
  { id: 'atacado', label: 'Atacado' }
];
export const categoryLabel = id => CATEGORIES.find(c => c.id === id)?.label ?? id;

export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || '5511999999999';
export const PIX_OFF = Number(process.env.NEXT_PUBLIC_PIX_DESCONTO ?? 5) / 100;
export const INSTALLMENTS = 10;

export const brl = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const pix = cents => Math.round(cents * (1 - PIX_OFF));
export const waLink = msg => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg || 'Olá! Vim pelo site da House3D.');

export function slugify(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'produto';
}
export const onlyDigits = s => String(s ?? '').replace(/\D/g, '');
