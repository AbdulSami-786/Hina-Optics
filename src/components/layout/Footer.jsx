import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone } from 'lucide-react';
import { SHOP } from '../../config';
import { waLink } from '../../lib/whatsapp';
import Logo from '../ui/Logo';
import Button from '../ui/Button';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../ui/icons';

// Light grey footer with four plain link columns, centred social icons and a thin legal bar (as in the reference)
const COLS = [
  { title: 'Browse', links: [['Glasses', '/glasses'], ['Sunglasses', '/sunglasses'], ['Contact lenses', '/contact-lenses'], ['Offers', '/offers'], ['Saved frames', '/wishlist'], ['Your basket', '/cart']] },
  { title: 'Services', links: [['Book an eye test', '/eye-test'], ['Upload your prescription', '/prescription'], ['Contact lens fitting', '/eye-test'], ['Order on WhatsApp', '/help']] },
  { title: 'Eye health', links: [['How to read a prescription', '/help'], ['Choosing lenses', '/help'], ['Prices and currency', '/help'], ['Help and FAQs', '/help']] },
  { title: 'About', links: [['About Hina Optics', '/about'], ['Find a store', '/stores'], ['Contact us', '/contact']] },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-surface">
      <div className="container-x pb-4 pt-14 sm:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-xl font-semibold">{c.title}</p>
              <ul className="mt-5 space-y-4">
                {c.links.map(([label, to]) => <li key={label}><Link to={to} className="inline-block py-0.5 text-base transition hover:text-gold-strong hover:underline">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 grid gap-4 border-t border-line pt-10 text-center sm:grid-cols-3 sm:text-left">
          <p className="flex items-start justify-center gap-2.5 sm:justify-start"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" />{SHOP.address}</p>
          <a href={`tel:${SHOP.phoneDisplay.replace(/\s/g, '')}`} className="flex min-h-11 items-center justify-center gap-2.5 hover:text-gold-strong sm:justify-center"><Phone className="h-5 w-5 text-gold-strong" />{SHOP.phoneDisplay}</a>
          <p className="flex items-center justify-center gap-2.5 sm:justify-end"><Clock className="h-5 w-5 text-gold-strong" />{SHOP.hours[0][0]} {SHOP.hours[0][1]}</p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-6">
          <Button href={waLink(`Hi ${SHOP.name}!`)} target="_blank" rel="noopener noreferrer" variant="whatsapp"><WhatsAppIcon className="h-5 w-5" />Chat on WhatsApp</Button>
          <div className="flex gap-3 text-muted">
            <a href={SHOP.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full transition hover:text-gold-strong"><InstagramIcon className="h-7 w-7" /></a>
            <a href={SHOP.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full transition hover:text-gold-strong"><FacebookIcon className="h-7 w-7" /></a>
          </div>
        </div>
      </div>

      <div className="mt-12 bg-bg">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-[0.9375rem] sm:flex-row">
          <div className="flex items-center gap-3"><Logo size="sm" /></div>
          <p>© {new Date().getFullYear()} {SHOP.name}</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {[['Help', '/help'], ['Contact', '/contact'], ['Stores', '/stores']].map(([l, to], i) => (
              <li key={l} className="flex items-center gap-3">{i > 0 && <span className="text-line" aria-hidden="true">|</span>}<Link to={to} className="hover:underline">{l}</Link></li>
            ))}
          </ul>
        </div>
        <p className="container-x pb-6 text-center text-xs text-muted">Eye tests and prescriptions should be checked by a qualified eye-care professional.</p>
      </div>
    </footer>
  );
}
