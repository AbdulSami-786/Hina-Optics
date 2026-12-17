import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, Eye, Heart, MessageCircle, ScanLine, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useLocale } from '../context/LocaleContext';
import { COATINGS, LENS_THICKNESS, PRODUCTS, PURPOSES, VISION_TYPES, getProduct } from '../lib/catalog';
import { buildOrderMessage, lensLines } from '../lib/order';
import { hasRx, openWhatsApp } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import { WhatsAppIcon } from '../components/ui/icons';
import { Breadcrumbs, ProductImage, Swatch } from '../components/ui/Bits';
import ProductCard from '../components/ProductCard';
import Carousel from '../components/Carousel';
import NotFound from './NotFound';

function Option({ type = 'radio', checked, onChange, title, desc, price, name }) {
  return (
    <label className={`relative flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 p-4 transition ${checked ? 'border-gold-strong bg-gold-soft' : 'border-line bg-card hover:border-gold-strong/60'}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-gold-strong peer-focus-visible:ring-offset-2 ${type === 'radio' ? 'rounded-full' : 'rounded-md'} ${checked ? 'border-gold-strong bg-gold-strong text-bg' : 'border-muted/60'}`}>
        {checked && <Check className="h-3 w-3" strokeWidth={4} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {desc && <span className="mt-0.5 block text-sm leading-snug text-muted">{desc}</span>}
      </span>
      {price != null && <span className="shrink-0 pt-0.5 text-sm font-bold">{price === 0 ? <span className="text-muted">Included</span> : <>+<Price amount={price} /></>}</span>}
    </label>
  );
}

function Step({ n, title, children }) {
  return (
    <section className="border-t border-line pt-6 first:border-0 first:pt-0">
      <h3 className="mb-3 flex items-center gap-3 text-lg font-bold">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-inverse text-sm text-on-inverse">{n}</span>{title}
      </h3>
      <div className="grid gap-2.5">{children}</div>
    </section>
  );
}

function Gallery({ images, alt }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [pos, setPos] = useState('50% 50%');
  const box = useRef(null);
  useEffect(() => setI(0), [images]);
  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    setPos(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const labels = ['Front', 'Angle', 'Side'];
  return (
    <div>
      <div
        ref={box}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setZoom(true)}
        onPointerLeave={() => setZoom(false)}
        onPointerMove={(e) => e.pointerType === 'mouse' && move(e)}
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-white [@media(hover:hover)]:cursor-zoom-in"
      >
        <img src={`${images[i]}.webp`} alt={`${alt} — ${labels[i] || 'view'}`} width="1200" height="900" decoding="async" fetchPriority="high" className="h-full w-full object-contain transition-transform duration-200 will-change-transform" style={{ transform: zoom ? 'scale(1.9)' : 'scale(1)', transformOrigin: pos }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {images.map((src, k) => (
          <button key={src} type="button" onClick={() => setI(k)} aria-label={`Show ${labels[k] || 'view'} view`} aria-pressed={i === k} className={`overflow-hidden rounded-2xl border-2 bg-white transition ${i === k ? 'border-gold-strong' : 'border-line hover:border-muted'}`}>
            <div className="aspect-[4/3]"><img src={`${src}-sm.webp`} alt="" loading="lazy" width="600" height="450" className="h-full w-full object-contain" /></div>
            <span className="block bg-surface py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-muted">{labels[k]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Product() {
  const { id } = useParams();
  const product = getProduct(id);
  const [sp, setSp] = useSearchParams();
  const { addToCart, wishlist, toggleWish, savedRx } = useShop();
  const { format, currency, country } = useLocale();

  const vi = Math.min(Math.max(parseInt(sp.get('v') || '0', 10) || 0, 0), (product?.variants.length || 1) - 1);
  const [purpose, setPurpose] = useState('frame');
  const [vision, setVision] = useState('single');
  const [thickness, setThickness] = useState('150');
  const [coatings, setCoatings] = useState([]);
  const [rxMode, setRxMode] = useState('later');
  const [added, setAdded] = useState(false);

  useTitle(product ? `${product.name} ${product.type === 'sunglasses' ? 'sunglasses' : 'glasses'}` : 'Not found');
  useEffect(() => { setPurpose('frame'); setVision('single'); setThickness('150'); setCoatings([]); setRxMode(hasRx(savedRx) ? 'saved' : 'later'); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => (product ? PRODUCTS.filter((p) => p.type === product.type && p.id !== product.id).sort((a, b) => (b.shape === product.shape) - (a.shape === product.shape) || (b.gender === product.gender) - (a.gender === product.gender)).slice(0, 8) : []), [product]);
  if (!product) return <NotFound />;

  const type = product.type;
  const v = product.variants[vi];
  const isRx = purpose === 'rx';
  const showCoatings = type === 'sunglasses' || purpose !== 'frame';

  const extra =
    PURPOSES[type].find((p) => p.id === purpose).price +
    (isRx ? VISION_TYPES.find((x) => x.id === vision).price + LENS_THICKNESS.find((x) => x.id === thickness).price : 0) +
    (showCoatings ? coatings.reduce((n, c) => n + (COATINGS[type].find((x) => x.id === c)?.price || 0), 0) : 0);
  const total = product.price + extra;

  const lines = lensLines({ type, purpose, vision, thickness, coatings: showCoatings ? coatings : [], rxMode, PURPOSES, VISION_TYPES, LENS_THICKNESS, COATINGS });
  const item = {
    key: [product.id, vi, purpose, isRx ? vision : '', isRx ? thickness : '', showCoatings ? [...coatings].sort().join('+') : '', isRx ? rxMode : ''].join('|'),
    kind: 'frame', productId: product.id, name: product.name, variant: v.name, image: v.images[0], to: `/product/${product.id}?v=${vi}`,
    unit: total, lines,
  };

  const add = () => { addToCart(item); setAdded(true); setTimeout(() => setAdded(false), 1800); };
  const orderNow = () => openWhatsApp(buildOrderMessage({ items: [{ ...item, qty: 1 }], format, currency, customer: { country: country.name }, rx: savedRx, includeRx: isRx && rxMode === 'saved' }));
  const saved = wishlist.includes(product.id);
  const toggle = (arr, x) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: type === 'sunglasses' ? 'Sunglasses' : 'Glasses', to: `/${type}` }, { label: product.name }]} />
      <div className="container-x grid gap-8 pb-16 pt-5 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24">
        <div className="lg:sticky lg:top-[168px] lg:self-start"><Gallery images={v.images} alt={`${product.name} ${v.name}`} /></div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.badge && <span className="mb-2 inline-block rounded-full bg-inverse px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-on-inverse">{product.badge}</span>}
              <h1 className="heading-display text-4xl sm:text-5xl">{product.name}</h1>
              <p className="mt-2 text-muted">{type === 'sunglasses' ? 'Sunglasses' : 'Glasses'} · {product.shape} · {product.material} · {product.gender}</p>
              {(product.brand || product.size) && (
                <p className="mt-1 text-sm text-muted">
                  {product.brand && <><span className="font-semibold text-ink">Brand:</span> {product.brand}</>}
                  {product.brand && product.size && ' · '}
                  {product.size && <><span className="font-semibold text-ink">Size:</span> {product.size} mm</>}
                </p>
              )}
            </div>
            <button type="button" onClick={() => toggleWish(product.id)} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save frame'} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition hover:border-gold-strong">
              <Heart className={`h-5 w-5 ${saved ? 'fill-[#c0262d] text-[#c0262d]' : ''}`} />
            </button>
          </div>

          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 text-3xl font-bold">
            <Price amount={total} />
            {product.oldPrice > product.price && (
              <>
                <Price amount={total + product.oldPrice - product.price} className="text-xl font-normal text-muted line-through" />
                <span className="rounded-full bg-[#c0262d] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">Save <Price amount={product.oldPrice - product.price} /></span>
              </>
            )}
          </p>
          <p className="text-sm text-muted">{extra > 0 ? <>Frame <Price amount={product.price} /> + lenses &amp; options <Price amount={extra} /></> : 'Frame price. Choose your lenses below.'}</p>

          {product.description && <p className="mt-4 max-w-prose leading-relaxed text-muted">{product.description}</p>}

          <div className="mt-6">
            <p className="mb-2.5 text-sm"><span className="font-semibold">Colour:</span> <span className="text-muted">{v.name}</span></p>
            <div className="flex flex-wrap gap-3">
              {product.variants.map((s, i) => <Swatch key={s.name + i} frame={s.frame} lens={s.lens} size={34} active={i === vi} label={s.name} onClick={() => { const n = new URLSearchParams(sp); if (i) n.set('v', i); else n.delete('v'); setSp(n, { replace: true }); }} />)}
            </div>
          </div>

          <div className="mt-8 space-y-6 rounded-3xl border border-line bg-surface p-5 sm:p-7">
            <h2 className="heading-display text-3xl">Choose your lenses</h2>

            <Step n="1" title="What do you need?">
              {PURPOSES[type].map((o) => <Option key={o.id} name="purpose" checked={purpose === o.id} onChange={() => setPurpose(o.id)} title={o.title} desc={o.desc} price={o.price || (o.id === 'frame' || o.id === 'rx' ? undefined : 0)} />)}
            </Step>

            {isRx && (
              <>
                <Step n="2" title="Vision type">
                  {VISION_TYPES.map((o) => <Option key={o.id} name="vision" checked={vision === o.id} onChange={() => setVision(o.id)} title={o.title} desc={o.desc} price={o.price} />)}
                </Step>
                <Step n="3" title="Lens thickness">
                  {LENS_THICKNESS.map((o) => <Option key={o.id} name="thick" checked={thickness === o.id} onChange={() => setThickness(o.id)} title={o.title} desc={o.desc} price={o.price} />)}
                </Step>
              </>
            )}

            {showCoatings && (
              <Step n={isRx ? '4' : '2'} title="Lens extras (optional)">
                {COATINGS[type].map((o) => <Option key={o.id} type="checkbox" checked={coatings.includes(o.id)} onChange={() => setCoatings((c) => toggle(c, o.id))} title={o.title} desc={o.desc} price={o.price} />)}
              </Step>
            )}

            {isRx && (
              <Step n="5" title="Your prescription">
                {hasRx(savedRx) && <Option name="rx" checked={rxMode === 'saved'} onChange={() => setRxMode('saved')} title="Use my saved prescription" desc={`${savedRx.right.sph || '—'} / ${savedRx.left.sph || '—'} (right / left sphere) — saved on this device`} />}
                <Option name="rx" checked={rxMode === 'later'} onChange={() => setRxMode('later')} title="I’ll send it on WhatsApp" desc="Send a photo or the numbers after you place your order." />
                <Link to="/prescription" className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-gold-strong/60 bg-card p-4 transition hover:bg-gold-soft">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-on-gold"><ScanLine className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{hasRx(savedRx) ? 'Update my prescription' : 'Add my prescription now'}</span><span className="block text-sm text-muted">Upload a photo and we fill the form for you.</span></span>
                </Link>
              </Step>
            )}
          </div>

          <div className="mt-6 hidden gap-3 sm:grid sm:grid-cols-2 lg:grid">
            <Button variant="gold" size="lg" full onClick={add}>{added ? <><Check className="h-5 w-5" />Added to basket</> : <><ShoppingBag className="h-5 w-5" />Add to basket</>}</Button>
            <Button variant="whatsapp" size="lg" full onClick={orderNow}><WhatsAppIcon className="h-5 w-5" />Order this on WhatsApp</Button>
          </div>
          <div className="mt-6 grid gap-3 sm:hidden">
            <Button variant="whatsapp" size="lg" full onClick={orderNow}><WhatsAppIcon className="h-5 w-5" />Order this on WhatsApp</Button>
          </div>

          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            {[[Eye, 'See every angle', 'Front, angle & side photos'], [ShieldCheck, 'Quality checked', 'Inspected before dispatch'], [MessageCircle, 'Real human help', 'Ask us anything on WhatsApp']].map(([Icon, t, d]) => (
              <li key={t} className="flex items-start gap-3 rounded-2xl border border-line p-3.5"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" /><span><span className="block font-semibold">{t}</span><span className="text-muted">{d}</span></span></li>
            ))}
          </ul>

          <dl className="mt-8 divide-y divide-line rounded-2xl border border-line text-sm">
            {[['Style', type === 'sunglasses' ? 'Sunglasses' : 'Glasses'], ['Frame shape', product.shape], ['Material', product.material], ['Suits', product.gender], ['Colour', v.name]].map(([k, val]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="font-semibold">{val}</dd></div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="container-x section">
            <h2 className="heading-display mb-8 text-3xl sm:text-4xl">You may also like</h2>
            <Carousel label="Related frames" key={product.id}>{related.map((p) => <ProductCard key={p.id} product={p} />)}</Carousel>
          </div>
        </section>
      )}

      {/* mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0"><p className="text-xs text-muted">Total</p><Price amount={total} className="text-lg font-bold" /></div>
          <Button variant="gold" full onClick={add} className="flex-1">{added ? <><Check className="h-5 w-5" />Added</> : <><ShoppingBag className="h-5 w-5" />Add to basket</>}</Button>
        </div>
      </div>
    </>
  );
}
