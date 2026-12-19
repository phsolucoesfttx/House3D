# House3D

Loja virtual de impressão 3D: landing page + vitrine, página de produto, carrinho com cálculo de frete dos Correios e painel para cadastrar produtos, fotos, preços e acompanhar pedidos.

Feita com **Next.js 16** (App Router), **Postgres** (Neon) e **Vercel Blob** para as fotos. Roda na Vercel.

## O que tem

| Área | Endereço | O que faz |
|------|----------|-----------|
| Loja | `/` | Banner, categorias, busca, vitrine com filtros, serviços, comunidade, newsletter |
| Produto | `/produto/[slug]` | Galeria de fotos, preço no Pix e parcelado, quantidade, cálculo de frete |
| Carrinho | `/carrinho` | Itens, frete (PAC/SEDEX), endereço pelo CEP, forma de pagamento, finalizar pedido |
| Painel | `/admin` | Login por senha, lista de produtos |
| Novo/editar | `/admin/produtos/...` | Nome, categoria, descrição, preço, preço "de", estoque, peso e medidas, fotos (arrastar e soltar), destaque, ocultar |
| Pedidos | `/admin/pedidos` | Pedidos recebidos com cliente, itens, frete e status; e-mails da newsletter |

Ao finalizar, o pedido é salvo no banco, o estoque é baixado e o cliente envia o resumo pelo WhatsApp da loja para combinar o pagamento. Preço, estoque e frete são sempre recalculados no servidor.

## Deploy na Vercel

1. Em <https://vercel.com/new>, importe `phsolucoesfttx/House3D` (Framework: **Next.js**, o resto padrão).
2. No projeto, abra **Storage** e crie:
   - **Neon (Postgres)**: cria a variável `DATABASE_URL`.
   - **Blob**: cria a variável `BLOB_READ_WRITE_TOKEN`.
3. Em **Settings > Environment Variables**, adicione:
   - `ADMIN_PASSWORD`: senha do painel
   - `SESSION_SECRET`: uma frase aleatória com mais de 32 caracteres
   - `NEXT_PUBLIC_WHATSAPP`: número da loja só com dígitos, ex. `5511987654321`
   - `CEP_ORIGEM`: CEP de onde saem os envios
   - `FRETE_GRATIS_ACIMA`: valor em reais para PAC grátis (0 desliga)
   - Correios (opcional, veja abaixo)
4. Crie as tabelas (e os produtos de exemplo) uma vez, do seu computador:
   ```bash
   npm install
   DATABASE_URL="cole-a-url-do-neon" npm run db:setup
   # sem produtos de exemplo: npm run db:setup -- --sem-exemplos
   ```
   Se pular este passo, as tabelas são criadas sozinhas no primeiro acesso, só sem os exemplos.
5. Faça o **Redeploy**. O painel fica em `https://seu-site.vercel.app/admin`.

Todas as variáveis estão descritas em [`.env.example`](.env.example).

## Frete dos Correios

O site usa a API oficial dos Correios (preço e prazo), que exige **contrato com os Correios** e um cartão de postagem com a API de preços liberada. Com o contrato:

1. Entre no [Correios Developers](https://cws.correios.com.br/) e gere o **código de acesso** às APIs.
2. Preencha na Vercel:
   - `CORREIOS_USUARIO`: seu usuário do Meu Correios
   - `CORREIOS_CODIGO_ACESSO`: o código gerado
   - `CORREIOS_CARTAO_POSTAGEM`: número do cartão de postagem
   - `CORREIOS_CONTRATO` e `CORREIOS_DR`: número do contrato e da DR
   - `CORREIOS_PAC` e `CORREIOS_SEDEX`: códigos dos serviços do seu contrato (padrão 03298 e 03220)

Sem essas variáveis o site mostra uma **estimativa** de frete (avisando o cliente) para a loja já funcionar. O cálculo usa o peso e as medidas da embalagem cadastrados em cada produto.

## Rodar no computador

Precisa de Node 20+ e um Postgres.

```bash
cp .env.example .env.local   # preencha DATABASE_URL, ADMIN_PASSWORD e SESSION_SECRET
npm install
npm run db:setup
npm run dev
```

Abra <http://localhost:3000> e <http://localhost:3000/admin>. Sem o Vercel Blob, as fotos ficam na pasta `.uploads/`.

## Próximos passos sugeridos

- Pagamento online (Mercado Pago ou Pagar.me) para receber Pix e cartão direto no site.
- Etiquetas de envio e rastreio.
- Contas de cliente com histórico de pedidos.
