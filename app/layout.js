import './globals.css';

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(site),
  title: 'House3D | Impressoras 3D, filamentos e resinas',
  description: 'Loja de impressão 3D: impressoras, filamentos, resinas, peças e serviços de impressão sob demanda. Envio para todo o Brasil e desconto no Pix.',
  openGraph: { title: 'House3D | Tudo para impressão 3D', description: 'Impressoras, filamentos, resinas, peças e serviços de impressão 3D.', type: 'website' }
};
export const viewport = { themeColor: '#101828' };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
