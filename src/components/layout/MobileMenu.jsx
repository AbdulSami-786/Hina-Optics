import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarCheck, ChevronDown, Heart, Moon, Sun, X } from 'lucide-react';
import { SHOP } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { useShop } from '../../context/ShopContext';
import Logo from '../ui/Logo';
import Button from '../ui/Button';
import { WhatsAppIcon } from '../ui/icons';
import { waLink } from '../../lib/whatsapp';
import SearchBox from './SearchBox';
import LocaleSelector from './LocaleSelector';
import { NAV } from './navData';

export default function MobileMenu({ open, onClose }) {
  const { isDark, toggle } = useTheme();
  const { wishlist } = useShop();
  const [sec, setSec] = useState(null);
  const loc = useLocation();

  useEffect(() => { onClose(); }, [loc.pathname, loc.search]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button type="button" aria-label="Close menu" onClick={onClose} className="fade-in absolute inset-0 bg-black/55" />
      <div className="absolute inset-y-0 left-0 flex w-[min(88vw,24rem)] flex-col bg-bg shadow-2xl" style={{ animation: 'slide-in-left .3s cubic-bezier(.22,1,.36,1)' }}>
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-4">
          <Logo size="sm" />
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"><X className="h-6 w-6" /></button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <SearchBox onDone={onClose} />
          <Button to="/eye-test" variant="gold" full className="mt-4"><CalendarCheck className="h-4 w-4" />Book an eye test</Button>

          <ul className="mt-4 divide-y divide-line border-y border-line">
            {NAV.map((item, i) => (
              <li key={item.label}>
                {item.menu ? (
                  <>
                    <button type="button" aria-expanded={sec === i} onClick={() => setSec(sec === i ? null : i)} className="flex w-full items-center justify-between py-3.5 text-left text-base font-semibold">
                      {item.label}<ChevronDown className={`h-5 w-5 text-muted transition ${sec === i ? 'rotate-180' : ''}`} />
                    </button>
                    {sec === i && (
                      <div className="space-y-4 pb-4">
                        <Link to={item.to} className="block rounded-lg bg-surface px-3 py-2.5 text-sm font-semibold text-gold-strong">Shop all {item.label.toLowerCase()}</Link>
                        {item.menu.columns.map((col) => (
                          <div key={col.title}>
                            <p className="eyebrow mb-1.5 px-3">{col.title}</p>
                            <ul>{col.links.map(([label, to]) => <li key={label}><Link to={to} className="block rounded-lg px-3 py-2 text-[0.9375rem] hover:bg-surface">{label}</Link></li>)}</ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link to={item.to} className="block py-3.5 text-base font-semibold">{item.label}</Link>
                )}
              </li>
            ))}
            <li><Link to="/wishlist" className="flex items-center gap-2 py-3.5 text-base font-semibold"><Heart className="h-5 w-5" />Saved frames{wishlist.length ? ` (${wishlist.length})` : ''}</Link></li>
            <li><Link to="/help" className="block py-3.5 text-base font-semibold">Help</Link></li>
            <li><Link to="/contact" className="block py-3.5 text-base font-semibold">Contact us</Link></li>
          </ul>

          <div className="mt-5 flex items-center justify-between gap-3">
            <LocaleSelector align="left" />
            <button type="button" onClick={toggle} aria-pressed={isDark} className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-gold-strong">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{isDark ? 'Light mode' : 'Night mode'}
            </button>
          </div>
        </div>

        <div className="shrink-0 border-t border-line p-4">
          <Button href={waLink(`Hi ${SHOP.name}, I need some help.`)} target="_blank" rel="noopener noreferrer" variant="whatsapp" full><WhatsAppIcon className="h-5 w-5" />Chat on WhatsApp</Button>
        </div>
      </div>
    </div>
  );
}
