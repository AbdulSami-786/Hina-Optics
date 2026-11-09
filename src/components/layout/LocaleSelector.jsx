import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, LocateFixed, Search } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { COUNTRIES } from '../../lib/countries';
import Flag from '../ui/Flag';

// Shows the visitor's country flag + currency in the navbar; lets them change it.
export default function LocaleSelector({ align = 'right', compact = false }) {
  const { country, currency, chooseCountry, resetAuto, manual, detecting } = useLocale();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(s) || c.currency.toLowerCase().includes(s)) : COUNTRIES;
  }, [q]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Country and currency: ${country.name}, ${currency}. Change`}
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm font-semibold transition hover:border-gold-strong"
      >
        {detecting ? <span className="h-4 w-[22px] animate-pulse rounded-[3px] bg-line" /> : <Flag code={country.code} />}
        {!compact && <span className="hidden tabular-nums sm:inline">{currency}</span>}
        <ChevronDown className={`h-4 w-4 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="dialog" aria-label="Choose country and currency" className={`absolute top-[calc(100%+8px)] z-50 w-[min(92vw,22rem)] overflow-hidden rounded-2xl border border-line bg-card shadow-2xl ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <div className="border-b border-line p-3">
            <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wider text-muted">Country &amp; currency</p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search country or currency" className="field h-10 pl-9 text-sm" aria-label="Search country or currency" />
            </div>
            <button type="button" onClick={() => { resetAuto(); setOpen(false); }} className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-gold-strong hover:bg-gold-soft">
              <LocateFixed className="h-4 w-4" />
              {manual ? 'Detect my location again' : 'Detected from your location'}
            </button>
          </div>
          <ul className="max-h-72 overflow-y-auto p-1.5">
            {list.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => { chooseCountry(c.code); setOpen(false); setQ(''); }}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface ${c.code === country.code ? 'bg-gold-soft font-semibold' : ''}`}
                >
                  <Flag code={c.code} />
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-xs tabular-nums text-muted">{c.currency}</span>
                  {c.code === country.code && <Check className="h-4 w-4 text-gold-strong" />}
                </button>
              </li>
            ))}
            {!list.length && <li className="px-3 py-6 text-center text-sm text-muted">No match</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
