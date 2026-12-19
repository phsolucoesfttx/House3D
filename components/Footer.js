import Link from 'next/link';
import { waLink } from '@/lib/store';

export default function Footer() {
  return (
    <footer>
      <div className="container foot">
        <div>
          <Link href="/" className="logo">House<span>3D</span></Link>
          <p>Tudo para impressão 3D: impressoras, filamentos, resinas, peças e serviços.</p>
          <div className="pay"><span>Pix</span><span>Visa</span><span>Mastercard</span><span>Elo</span><span>Boleto</span></div>
        </div>
        <div>
          <h4>Loja</h4>
          <ul>
            <li><Link href="/?cat=impressora#produtos">Impressoras 3D</Link></li>
            <li><Link href="/?cat=filamento#produtos">Filamentos</Link></li>
            <li><Link href="/?cat=resina#produtos">Resinas</Link></li>
            <li><Link href="/?cat=peca#produtos">Peças e acessórios</Link></li>
          </ul>
        </div>
        <div>
          <h4>Ajuda</h4>
          <ul><li><a href="#">Trocas e devoluções</a></li><li><a href="#">Prazos de entrega</a></li><li><a href="#">Garantia</a></li><li><a href="#">Política de privacidade</a></li></ul>
        </div>
        <div>
          <h4>Atendimento</h4>
          <ul><li><a href={waLink()} target="_blank" rel="noopener">WhatsApp</a></li><li><a href="mailto:contato@house3d.com.br">contato@house3d.com.br</a></li><li>Seg. a sex., 9h às 18h</li></ul>
        </div>
      </div>
      <div className="container copy">
        <span>© {new Date().getFullYear()} House3D. Todos os direitos reservados.</span>
        <span>Preços e estoque sujeitos a alteração.</span>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  return (
    <a href={waLink()} className="wa-float" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>
    </a>
  );
}
