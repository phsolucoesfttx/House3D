// Cria as tabelas e, se a loja estiver vazia, cadastra produtos de exemplo.
// Uso: DATABASE_URL=... node scripts/setup-db.mjs   (ou npm run db:setup)
import postgres from 'postgres';
import { readFileSync } from 'node:fs';

const url = process.env.DATABASE_URL;
if (!url) { console.error('Defina DATABASE_URL.'); process.exit(1); }
const sql = postgres(url, { ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require', max: 1 });

const src = readFileSync(new URL('../lib/db.js', import.meta.url), 'utf8');
await sql.unsafe(src.match(/SCHEMA = `([\s\S]*?)`/)[1]);

const [{ count }] = await sql`SELECT count(*)::int FROM products`;
if (count === 0 && !process.argv.includes('--sem-exemplos')) {
  const P = (slug, name, category, price, old, color, badge, weight, dims, description, featured = false) => ({
    slug, name, category, price_cents: price, old_price_cents: old, color, badge, weight_g: weight,
    length_cm: dims[0], width_cm: dims[1], height_cm: dims[2], description, featured, stock: 20
  });
  const items = [
    P('impressora-3d-corexy-pro-256', 'Impressora 3D CoreXY Pro 256 com câmara fechada', 'impressora', 649900, 729900, '#ff6a13', 'Mais vendida', 14000, [50, 50, 55], 'Volume de impressão de 256 x 256 x 256 mm, nivelamento automático, câmara fechada e velocidade de até 500 mm/s.\n\nIdeal para PLA, PETG, ABS e ASA.', true),
    P('impressora-3d-multicor-4-cores', 'Impressora 3D Multicor 4 cores com AMS', 'impressora', 899000, 989000, '#2dd4bf', 'Lançamento', 18000, [60, 55, 60], 'Imprima em até 4 cores ou materiais na mesma peça, com troca automática de filamento.', true),
    P('impressora-resina-8k-10-polegadas', 'Impressora de Resina 8K 10" Mono LCD', 'impressora', 289900, 329900, '#a78bfa', '', 9000, [40, 40, 50], 'Tela mono de 10" com resolução 8K para miniaturas e joalheria com detalhes finos.'),
    P('filamento-pla-premium-1kg-preto', 'Filamento PLA Premium 1,75 mm 1 kg Preto', 'filamento', 9990, 11990, '#1d2939', '-17%', 1250, [21, 21, 8], 'PLA de alta qualidade com tolerância de ±0,02 mm. Temperatura de impressão: 190 a 220 °C.', true),
    P('filamento-petg-1kg-azul-translucido', 'Filamento PETG 1,75 mm 1 kg Azul Translúcido', 'filamento', 10990, null, '#3b82f6', '', 1250, [21, 21, 8], 'PETG resistente a impacto e umidade. Temperatura de impressão: 230 a 250 °C.'),
    P('filamento-pla-silk-1kg-dourado', 'Filamento PLA Silk 1,75 mm 1 kg Dourado', 'filamento', 12990, 14990, '#eab308', '', 1250, [21, 21, 8], 'Acabamento brilhante com efeito seda, ótimo para peças decorativas.'),
    P('filamento-tpu-95a-500g-vermelho', 'Filamento TPU 95A Flexível 1,75 mm 500 g Vermelho', 'filamento', 11990, null, '#ef4444', '', 700, [21, 21, 6], 'Filamento flexível para capas, vedações e peças que precisam dobrar.'),
    P('filamento-abs-1kg-branco', 'Filamento ABS 1,75 mm 1 kg Branco', 'filamento', 9490, null, '#f2f4f7', '', 1250, [21, 21, 8], 'ABS para peças técnicas e resistentes a temperatura.'),
    P('resina-padrao-405nm-1kg-cinza', 'Resina Padrão 405 nm 1 kg Cinza', 'resina', 15990, 17990, '#94a3b8', '', 1200, [12, 12, 20], 'Resina padrão de baixo odor para impressoras LCD/DLP de 405 nm.'),
    P('resina-lavavel-agua-1kg-transparente', 'Resina Lavável em Água 1 kg Transparente', 'resina', 18990, null, '#7dd3fc', '', 1200, [12, 12, 20], 'Dispensa álcool isopropílico: lave as peças com água.'),
    P('kit-bicos-hotend-aco-endurecido', 'Kit Bicos Hotend 0,2 / 0,4 / 0,6 mm Aço Endurecido', 'peca', 8990, null, '#ff6a13', '', 100, [16, 11, 3], 'Bicos de aço endurecido para filamentos abrasivos (fibra de carbono, glow).'),
    P('mesa-pei-texturizada-256', 'Mesa PEI Texturizada Magnética 256 x 256 mm', 'peca', 14990, 17990, '#1d2939', '', 600, [30, 30, 3], 'Superfície texturizada com ótima aderência e soltura fácil das peças.'),
    P('caixa-10-rolos-pla-sortidos', 'Caixa 10 rolos PLA 1 kg (cores sortidas)', 'atacado', 79900, 99900, '#ff6a13', 'Atacado', 12500, [45, 45, 25], 'Dez rolos de PLA 1 kg em cores sortidas. Preço especial para farms de impressão.'),
    P('caixa-10-rolos-petg-sortidos', 'Caixa 10 rolos PETG 1 kg (cores sortidas)', 'atacado', 89900, 109900, '#3b82f6', 'Atacado', 12500, [45, 45, 25], 'Dez rolos de PETG 1 kg em cores sortidas.')
  ];
  await sql`INSERT INTO products ${sql(items)}`;
  console.log(`${items.length} produtos de exemplo cadastrados.`);
}
console.log('Banco pronto.');
await sql.end();
