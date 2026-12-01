import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { SHOP } from '../../config';
import { waLink } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../ui/icons';
import Header from './Header';
import Footer from './Footer';
import MobileMenu from './MobileMenu';
import CartDrawer from './CartDrawer';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

export default function Layout() {
  const [menu, setMenu] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { pathname } = useLocation();
  const closeMenu = useCallback(() => setMenu(false), []);

  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 900);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const onProduct = pathname.startsWith('/product/');
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold focus:text-on-gold">Skip to content</a>
      <ScrollToTop />
      <Header onMenu={() => setMenu(true)} />
      <MobileMenu open={menu} onClose={closeMenu} />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="grid min-h-[50vh] place-items-center" role="status" aria-label="Loading"><span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-gold-strong" /></div>}>
          <div key={pathname} className="page-in"><Outlet /></div>
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />

      <div className={`fixed right-4 z-30 flex flex-col items-end gap-3 sm:right-6 ${onProduct ? 'bottom-24 lg:bottom-6' : 'bottom-4 sm:bottom-6'}`}>
        {showTop && (
          <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card shadow-lg transition hover:border-gold-strong">
            <ArrowUp className="h-5 w-5" />
          </button>
        )}
        <a href={waLink(`Hi ${SHOP.name}, I have a question.`)} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="grid h-14 w-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-xl transition hover:scale-105 hover:bg-[#188f48]">
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      </div>
    </div>
  );
}
