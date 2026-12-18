# House3D

Loja virtual da House3D (impressão 3D). É um site estático (HTML e CSS puros), sem etapa de build.

## Estrutura

| Arquivo       | Para que serve                                   |
|---------------|--------------------------------------------------|
| `index.html`  | Loja: produtos, carrinho e links de WhatsApp     |
| `404.html`    | Página exibida quando a URL não existe           |
| `favicon.svg` | Ícone da aba do navegador                        |
| `robots.txt`  | Permite que buscadores indexem o site            |
| `vercel.json` | URLs limpas, cabeçalhos de segurança e cache     |

## Deploy na Vercel

### Pelo site (recomendado)

1. Acesse <https://vercel.com/new> e entre com sua conta do GitHub.
2. Em **Import Git Repository**, escolha `phsolucoesfttx/House3D`.
   Se ele não aparecer, clique em **Adjust GitHub App Permissions** e libere o repositório.
3. Na tela de configuração, deixe:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./`
   - **Build Command:** vazio
   - **Output Directory:** vazio
4. Clique em **Deploy**.

Depois disso, cada push na `main` gera um novo deploy de produção, e cada outra branch ou pull request ganha uma URL de pré-visualização.

### Pela linha de comando

```bash
npm i -g vercel
vercel        # cria um deploy de pré-visualização
vercel --prod # publica em produção
```

## Testar localmente

```bash
npx serve .
```

Depois abra <http://localhost:3000>.
