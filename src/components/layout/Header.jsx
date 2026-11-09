import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Heart, MapPin, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { PROMO_LINKS } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { useShop } from '../../context/ShopContext';
import { getProduct } from '../../lib/catalog';
import Logo from '../ui/Logo';
import Button from '../ui/Button';
import { ProductImage } from '../ui/Bits';
import LocaleSelector from './LocaleSelector';
import SearchBox from './SearchBox';
import { NAV } from './navData';

// Dark strip with underlined links, like the reference
function PromoStrip() {
  return (
    <div className="bg-[#141311] text-white dark:border-b dark:border-line">
      <ul className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-3.5 text-center text-[0.9375rem] font-medium leading-snug">
        {PROMO_LINKS.map((l, i) => (
          <li key={l.label} className="flex items-center gap-3">
            {i > 0 && <span aria-hidden="true" className="opacity-70">|</span>}
            <Link to={l.to} className="underline underline-offset-4 hover:text-gold">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MegaPanel({ menu, onNavigate }) {
  const feat = menu.feature && getProduct(menu.feature.id);
  return (
    <div className="absolute inset-x-0 top-full z-40 border-b border-t border-line bg-card shadow-2xl">
      <div className="container-x grid gap-10 py-8" style={{ gridTemplateColumns: `repeat(${menu.columns.length}, minmax(0, 1fr)) ${feat ? 'minmax(0, 1.2fr)' : ''}` }}>
        {menu.columns.map((col) => (
          <div key={col.title}>
            <p className="eyebrow mb-3">{col.title}</p>
            <ul className="space-y-0.5">
              {col.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} onClick={onNavigate} className="-mx-2 block rounded-lg px-2 py-1.5 text-[0.9375rem] hover:bg-surface hover:text-gold-strong">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {feat && (
          <Link to={menu.feature.to} onClick={onNavigate} className="group block overflow-hidden rounded-xl border border-line bg-surface">
            <div className="aspect-[4/3] bg-white"><ProductImage base={feat.variants[0].images[0]} alt="" small className="transition duration-500 group-hover:scale-105" /></div>
            <div className="flex items-center justify-between px-4 py-3 text-sm font-semibold">{menu.feature.title}<span aria-hidden="true">→</span></div>
          </Link>
        )}
      </div>
    </div>
  );
}

function DesktopNav({ searchOpen, onSearch }) {
  const [open, setOpen] = useState(null);
  const loc = useLocation();
  const closeTimer = useRef(null);
  useEffect(() => setOpen(null), [loc.pathname, loc.search]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const enter = (i) => { clearTimeout(closeTimer.current); setOpen(i); };
  const leave = () => { closeTimer.current = setTimeout(() => setOpen(null), 120); };

  return (
    <div onMouseLeave={leave} onMouseEnter={() => clearTimeout(closeTimer.current)}>
      <nav aria-label="Main" className="container-wide relative">
        <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center">
          <span />
          <ul className="flex h-full items-center gap-1 xl:gap-3">
            {NAV.map((item, i) => (
              <li key={item.label} onMouseEnter={() => (item.menu ? enter(i) : setOpen(null))} className={`h-full ${item.hideXl ? 'xl:hidden' : ''}`}>
                <NavLink
                  to={item.to}
                  aria-haspopup={item.menu ? 'true' : undefined}
                  aria-expanded={item.menu ? open === i : undefined}
                  onFocus={() => (item.menu ? enter(i) : setOpen(null))}
                  className={({ isActive }) => `relative flex h-full items-center gap-1 px-3 text-[1.0625rem] font-medium transition hover:text-gold-strong xl:px-4 ${isActive || open === i ? 'text-gold-strong' : ''}`}
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {item.menu && <ChevronDown className={`h-4 w-4 transition ${open === i ? 'rotate-180' : ''}`} />}
                      <span className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold transition ${isActive || open === i ? 'opacity-100' : 'opacity-0'}`} />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={onSearch} aria-label={searchOpen ? 'Close search' : 'Search'} aria-expanded={searchOpen} className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-surface">
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>
            <Button to="/eye-test" variant="primary" size="md">Book an eye test</Button>
          </div>
        </div>
        {open !== null && NAV[open].menu && <MegaPanel menu={NAV[open].menu} onNavigate={() => setOpen(null)} />}
      </nav>
    </div>
  );
}

export default function Header({ onMenu }) {
  const { isDark, toggle } = useTheme();
  const { count, wishlist, setCartOpen } = useShop();
  const [searchOpen, setSearchOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setSearchOpen(false), [loc.pathname, loc.search]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const iconBtn = 'relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-surface';
  const bag = (
    <button type="button" onClick={() => setCartOpen(true)} aria-label={`Basket (${count} items)`} className={iconBtn}>
      <ShoppingBag className="h-[22px] w-[22px]" />
      {count > 0 && <span key={count} className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-on-gold" style={{ animation: 'pop .3s ease' }}>{count}</span>}
    </button>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        {/* ---------- mobile ---------- */}
        <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:hidden">
          <button type="button" onClick={onMenu} className="justify-self-start py-2 pr-3 text-lg font-semibold" aria-label="Open menu">Menu</button>
          <Logo size="md" compactMobile />
          <div className="flex items-center justify-end gap-0.5">
            <LocaleSelector compact />
            <button type="button" onClick={() => setSearchOpen((o) => !o)} aria-label="Search" aria-expanded={searchOpen} className={iconBtn}>{searchOpen ? <X className="h-[22px] w-[22px]" /> : <Search className="h-[22px] w-[22px]" />}</button>
            {bag}
          </div>
        </div>

        {/* ---------- desktop ---------- */}
        <div className="hidden lg:block">
          <div className="container-wide grid h-[76px] grid-cols-[1fr_auto_1fr] items-center">
            <Link to="/stores" className="inline-flex items-center gap-2 justify-self-start text-[1.0625rem] font-semibold hover:text-gold-strong"><MapPin className="h-5 w-5" />Find a store</Link>
            <Logo size="md" />
            <div className="flex items-center justify-end gap-1.5">
              <div className="mr-2 hidden xl:block"><Button to="/prescription" variant="outline" size="sm">Upload prescription</Button></div>
              <LocaleSelector />
              <button type="button" onClick={toggle} aria-label={isDark ? 'Switch to light mode' : 'Switch to night mode'} aria-pressed={isDark} className={iconBtn}>{isDark ? <Sun className="h-[22px] w-[22px]" /> : <Moon className="h-[22px] w-[22px]" />}</button>
              <Link to="/wishlist" aria-label={`Saved frames (${wishlist.length})`} className={iconBtn}>
                <Heart className="h-[22px] w-[22px]" />
                {wishlist.length > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-on-gold">{wishlist.length}</span>}
              </Link>
              {bag}
            </div>
          </div>
          <DesktopNav searchOpen={searchOpen} onSearch={() => setSearchOpen((o) => !o)} />
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-bg">
            <div className="container-x py-4"><SearchBox autoFocus onDone={() => setSearchOpen(false)} className="mx-auto max-w-2xl" /></div>
          </div>
        )}
      </header>
      <PromoStrip />
    </>
  );
}
