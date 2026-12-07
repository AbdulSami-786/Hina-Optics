import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { CATEGORIES, COLOUR_FAMILIES, GENDERS, MATERIALS, PRICE_BUCKETS, PRODUCTS, SHAPES, SORTS, filterProducts } from '../lib/catalog';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import ProductCard from '../components/ProductCard';
import { Breadcrumbs } from '../components/ui/Bits';

const COPY = {
  glasses: { title: 'Glasses', intro: 'Prescription-ready frames. Pick a frame, add your lenses and we do the rest.' },
  sunglasses: { title: 'Sunglasses', intro: 'Tinted, mirrored and gradient lenses — add your prescription to any pair.' },
  all: { title: 'All frames', intro: 'Every glasses and sunglasses frame in one place.' },
};
const KEYS = ['category', 'gender', 'shape', 'material', 'colour', 'price'];
const PAGE = 12;

function useFilters() {
  const [sp, setSp] = useSearchParams();
  const f = useMemo(() => {
    const o = { q: sp.get('q') || '', sort: sp.get('sort') || 'rec' };
    KEYS.forEach((k) => { o[k] = (sp.get(k) || '').split(',').filter(Boolean); });
    return o;
  }, [sp]);
  const toggle = (key, val) => {
    const next = new URLSearchParams(sp);
    const cur = (next.get(key) || '').split(',').filter(Boolean);
    const upd = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val];
    if (upd.length) next.set(key, upd.join(',')); else next.delete(key);
    setSp(next, { replace: true });
  };
  const setSort = (v) => { const next = new URLSearchParams(sp); if (v === 'rec') next.delete('sort'); else next.set('sort', v); setSp(next, { replace: true }); };
  const clear = () => { const next = new URLSearchParams(); if (sp.get('q')) next.set('q', sp.get('q')); setSp(next, { replace: true }); };
  return { f, toggle, setSort, clear };
}

function Group({ title, children, defaultOpen = true }) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[0.9375rem] font-bold [&::-webkit-details-marker]:hidden">
        {title}<ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-1">{children}</div>
    </details>
  );
}

function Check({ checked, onChange, children, count }) {
  if (count === 0 && !checked) return null; // nothing would match
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-[0.9375rem] hover:bg-surface">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-[18px] w-[18px] shrink-0 rounded border-line accent-[var(--gold-strong)]" />
      <span className="flex flex-1 items-center gap-2">{children}</span>
      {count != null && <span className="text-xs tabular-nums text-muted">{count}</span>}
    </label>
  );
}

function Filters({ f, toggle, base }) {
  const { format } = useLocale();
  const countFor = (key, val) => filterProducts(base, { ...f, [key]: [val] }).length;
  return (
    <div>
      {CATEGORIES.length > 0 && <Group title="Category">{CATEGORIES.map((c) => <Check key={c} checked={f.category.includes(c)} onChange={() => toggle('category', c)} count={countFor('category', c)}>{c}</Check>)}</Group>}
      <Group title="Gender">{GENDERS.map((g) => <Check key={g} checked={f.gender.includes(g)} onChange={() => toggle('gender', g)} count={countFor('gender', g)}>{g}</Check>)}</Group>
      <Group title="Frame shape">{SHAPES.map((s) => <Check key={s} checked={f.shape.includes(s)} onChange={() => toggle('shape', s)} count={countFor('shape', s)}>{s}</Check>)}</Group>
      <Group title="Colour">
        {COLOUR_FAMILIES.map((c) => (
          <Check key={c.id} checked={f.colour.includes(c.id)} onChange={() => toggle('colour', c.id)} count={countFor('colour', c.id)}>
            <span className="h-4 w-4 rounded-full ring-1 ring-black/20" style={{ background: c.hex }} />{c.id}
          </Check>
        ))}
      </Group>
      <Group title="Material">{MATERIALS.map((m) => <Check key={m} checked={f.material.includes(m)} onChange={() => toggle('material', m)} count={countFor('material', m)}>{m}</Check>)}</Group>
      <Group title="Price" defaultOpen={false}>
        {PRICE_BUCKETS.map((b) => (
          <Check key={b.id} checked={f.price.includes(b.id)} onChange={() => toggle('price', b.id)}>
            {b.min == null ? `${b.label} ${format(b.max)}` : b.max == null ? `${b.label} ${format(b.min)}` : `${format(b.min)} – ${format(b.max)}`}
          </Check>
        ))}
      </Group>
    </div>
  );
}

export default function Listing({ type = 'glasses' }) {
  const copy = COPY[type];
  useTitle(copy.title);
  const { f, toggle, setSort, clear } = useFilters();
  const [show, setShow] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);

  const base = useMemo(() => (type === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.type === type)), [type]);
  const list = useMemo(() => filterProducts(base, f), [base, f]);
  const active = KEYS.flatMap((k) => f[k].map((v) => [k, v]));

  useEffect(() => setShow(PAGE), [f, type]);
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  const crumbs = [{ label: 'Home', to: '/' }, { label: f.q ? `Search “${f.q}”` : copy.title }];
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="container-x pb-16 pt-4 sm:pb-24">
        <header className="mb-6 max-w-3xl">
          <h1 className="heading-display text-4xl sm:text-5xl">{f.q ? <>Results for “{f.q}”</> : copy.title}</h1>
          {!f.q && <p className="mt-3 text-lg text-muted">{copy.intro}</p>}
        </header>

        <div className="sticky top-[68px] z-20 -mx-4 mb-5 flex items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
          <Button variant="soft" size="sm" onClick={() => setDrawer(true)} className="lg:hidden"><SlidersHorizontal className="h-4 w-4" />Filters{active.length ? ` (${active.length})` : ''}</Button>
          <p className="hidden text-sm text-muted lg:block" aria-live="polite"><strong className="text-ink">{list.length}</strong> {list.length === 1 ? 'frame' : 'frames'}</p>
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden font-semibold sm:inline">Sort by</span>
            <select value={f.sort} onChange={(e) => setSort(e.target.value)} className="field h-10 w-auto min-w-0 max-w-full pr-8 text-sm font-medium sm:min-w-44">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div className="grid gap-10 lg:grid-cols-[17rem_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-[168px] max-h-[calc(100dvh-190px)] overflow-y-auto pr-2">
              <div className="flex items-center justify-between border-b border-line pb-3"><h2 className="text-lg font-bold">Filters</h2>{active.length > 0 && <button type="button" onClick={clear} className="text-sm font-semibold text-gold-strong hover:underline">Clear all</button>}</div>
              <Filters f={f} toggle={toggle} base={base} />
            </div>
          </aside>

          <section aria-label="Products">
            {active.length > 0 && (
              <ul className="mb-5 flex flex-wrap items-center gap-2">
                {active.map(([k, v]) => (
                  <li key={k + v}><button type="button" onClick={() => toggle(k, v)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1.5 pl-3.5 pr-2.5 text-sm font-medium hover:border-gold-strong">{PRICE_BUCKETS.find((b) => b.id === v) ? 'Price' : v}<X className="h-3.5 w-3.5" /></button></li>
                ))}
                <li><button type="button" onClick={clear} className="px-2 text-sm font-semibold text-gold-strong hover:underline">Clear all</button></li>
              </ul>
            )}

            {list.length ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {list.slice(0, show).map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
                </div>
                {show < list.length && (
                  <div className="mt-10 text-center">
                    <p className="mb-3 text-sm text-muted">Showing {Math.min(show, list.length)} of {list.length}</p>
                    <Button variant="outline" size="lg" onClick={() => setShow((s) => s + PAGE)}>Show more</Button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
                {base.length === 0 ? (
                  <>
                    <p className="heading-display text-3xl">New styles coming soon</p>
                    <p className="mx-auto mt-2 max-w-md text-muted">We are adding new frames here. Meanwhile, see our glasses or ask us on WhatsApp.</p>
                    <Button to="/glasses" variant="primary" className="mt-6">Browse glasses</Button>
                  </>
                ) : (
                  <>
                    <p className="heading-display text-3xl">No frames match</p>
                    <p className="mx-auto mt-2 max-w-md text-muted">Try removing a filter or searching for something else.</p>
                    <Button onClick={clear} variant="primary" className="mt-6">Clear filters</Button>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" onClick={() => setDrawer(false)} className="fade-in absolute inset-0 bg-black/55" />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-bg shadow-2xl" style={{ animation: 'slide-in-up .3s cubic-bezier(.22,1,.36,1)' }}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Filters</h2><button type="button" onClick={() => setDrawer(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface"><X className="h-5 w-5" /></button></div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5"><Filters f={f} toggle={toggle} base={base} /></div>
            <div className="flex gap-3 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button variant="soft" onClick={clear} className="flex-1">Clear all</Button>
              <Button variant="primary" onClick={() => setDrawer(false)} className="flex-[2]">Show {list.length} frames</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
