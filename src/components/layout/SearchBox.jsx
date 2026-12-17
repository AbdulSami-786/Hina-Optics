import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PRODUCTS, filterProducts } from '../../lib/catalog';
import { ProductImage } from '../ui/Bits';
import Price from '../ui/Price';

export default function SearchBox({ onDone, className = '', autoFocus = false }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const results = useMemo(() => (q.trim().length > 0 ? filterProducts(PRODUCTS, { q }).slice(0, 6) : []), [q]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
    onDone?.();
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <form onSubmit={submit} role="search">
        <label htmlFor="site-search" className="sr-only">Search frames</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
        <input
          id="site-search"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search glasses, sunglasses, shapes…"
          autoComplete="off"
          className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-[0.9375rem] transition placeholder:text-muted focus:border-gold-strong focus:bg-card focus:outline-none focus:ring-4 focus:ring-gold/25"
        />
      </form>
      {open && q.trim() && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
          {results.length ? (
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => { nav(`/product/${p.id}`); setOpen(false); setQ(''); onDone?.(); }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface"
                  >
                    <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-white"><ProductImage base={p.variants[0].images[0]} alt="" small /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{p.name}</span>
                      <span className="block truncate text-xs text-muted">{p.type === 'sunglasses' ? 'Sunglasses' : 'Glasses'} · {p.shape}</span>
                    </span>
                    <span className="flex flex-col items-end leading-tight">
                      <Price amount={p.price} className="text-sm font-semibold" />
                      {p.oldPrice > p.price && <Price amount={p.oldPrice} className="text-xs text-muted line-through" />}
                    </span>
                  </button>
                </li>
              ))}
              <li className="border-t border-line">
                <button type="button" onClick={submit} className="w-full px-4 py-3 text-left text-sm font-semibold text-gold-strong hover:bg-surface">See all results for “{q}”</button>
              </li>
            </ul>
          ) : (
            <p className="px-4 py-5 text-sm text-muted">No frames match “{q}”. Try a shape like “round” or a colour.</p>
          )}
        </div>
      )}
    </div>
  );
}
