import CartProvider from '@/components/CartProvider';
import Header from '@/components/Header';
import Footer, { WhatsAppFloat } from '@/components/Footer';

export default function StoreLayout({ children }) {
  return (
    <CartProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
    </CartProvider>
  );
}
