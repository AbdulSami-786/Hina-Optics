import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ScanLine } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useLocale } from '../context/LocaleContext';
import { COUNTRIES } from '../lib/countries';
import { buildOrderMessage } from '../lib/order';
import { fmtRx, hasRx, openWhatsApp, waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import { Breadcrumbs } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';
import { CartLine } from './Cart';

const load = () => { try { return JSON.parse(localStorage.getItem('hina.customer') || '{}'); } catch { return {}; } };

export default function Checkout() {
  useTitle('Checkout');
  const { cart, subtotal, savedRx, clearCart } = useShop();
  const { format, currency, country } = useLocale();
  const [c, setC] = useState(() => ({ name: '', phone: '', address: '', city: '', note: '', ...load() }));
  const [countryCode, setCountryCode] = useState('');
  const [includeRx, setIncludeRx] = useState(true);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const cc = countryCode || country.code;
  const ccName = COUNTRIES.find((x) => x.code === cc)?.name || country.name;
  const needsRx = cart.some((i) => i.lines?.some((l) => l.startsWith('Prescription:')));
  const set = (k, v) => setC((s) => ({ ...s, [k]: v }));

  const buildMsg = () => buildOrderMessage({
    items: cart, format, currency,
    customer: { name: c.name, phone: c.phone, address: [c.address, c.city].filter(Boolean).join(', '), country: ccName },
    rx: savedRx, includeRx: includeRx && hasRx(savedRx), note: c.note,
  });

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!c.name.trim()) err.name = 'Please enter your name';
    if (c.phone.replace(/\D/g, '').length < 7) err.phone = 'Please enter a valid phone number';
    setErrors(err);
    if (Object.keys(err).length) return;
    try { localStorage.setItem('hina.customer', JSON.stringify({ name: c.name, phone: c.phone, address: c.address, city: c.city })); } catch { /* ignore */ }
    openWhatsApp(buildMsg());
    setSent(true);
  };

  if (!cart.length && !sent) {
    return (
      <div className="container-x grid min-h-[50vh] place-content-center justify-items-center gap-4 py-20 text-center">
        <p className="heading-display text-4xl">Nothing to check out yet</p>
        <Button to="/glasses" variant="gold">Shop glasses</Button>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="container-x max-w-xl py-20 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#1fa855]/15 text-[#1fa855]"><CheckCircle2 className="h-9 w-9" /></span>
        <h1 className="heading-display mt-5 text-4xl sm:text-5xl">Your order is ready to send</h1>
        <p className="mt-4 text-lg text-muted">WhatsApp should have opened with your order already written. Just press <strong className="text-ink">send</strong>. We’ll confirm availability, delivery and payment with you there.</p>
        {needsRx && <p className="mt-3 text-sm text-muted">Tip: attach a photo of your prescription in the same chat so we can double-check it.</p>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href={waLink(buildMsg())} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg"><WhatsAppIcon className="h-5 w-5" />Open WhatsApp again</Button>
          <Button variant="outline" size="lg" onClick={() => { clearCart(); }} to="/">I’ve sent it — clear basket</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Basket', to: '/cart' }, { label: 'Checkout' }]} />
      <div className="container-x pb-20 pt-4">
        <h1 className="heading-display mb-8 text-4xl sm:text-5xl">Checkout</h1>
        <form onSubmit={submit} noValidate className="grid items-start gap-10 lg:grid-cols-[1fr_26rem]">
          <div className="space-y-8">
            <section className="rounded-3xl border border-line bg-card p-5 sm:p-7">
              <h2 className="mb-5 text-xl font-bold">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="mb-1 block text-sm font-semibold">Full name *</span><input className="field" value={c.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />{errors.name && <span className="mt-1 block text-sm text-[#c0262d]">{errors.name}</span>}</label>
                <label className="block"><span className="mb-1 block text-sm font-semibold">WhatsApp / phone *</span><input className="field" value={c.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} />{errors.phone && <span className="mt-1 block text-sm text-[#c0262d]">{errors.phone}</span>}</label>
                <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Delivery address</span><input className="field" value={c.address} onChange={(e) => set('address', e.target.value)} autoComplete="street-address" placeholder="House / street / area" /></label>
                <label className="block"><span className="mb-1 block text-sm font-semibold">City</span><input className="field" value={c.city} onChange={(e) => set('city', e.target.value)} autoComplete="address-level2" /></label>
                <label className="block"><span className="mb-1 block text-sm font-semibold">Country</span>
                  <select className="field" value={cc} onChange={(e) => setCountryCode(e.target.value)}>{COUNTRIES.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></label>
                <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Order note (optional)</span><textarea className="field" rows={3} value={c.note} onChange={(e) => set('note', e.target.value)} placeholder="Anything we should know" /></label>
              </div>
            </section>

            {hasRx(savedRx) && (
              <section className="rounded-3xl border border-line bg-card p-5 sm:p-7">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={includeRx} onChange={(e) => setIncludeRx(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--gold-strong)]" />
                  <span><span className="block text-lg font-bold">Include my saved prescription</span><span className="text-sm text-muted">It will be added to your WhatsApp message.</span></span>
                </label>
                <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-surface p-4 text-sm leading-relaxed text-muted">{fmtRx(savedRx)}</pre>
                <Link to="/prescription" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-strong hover:underline"><ScanLine className="h-4 w-4" />Edit prescription</Link>
              </section>
            )}
            {!hasRx(savedRx) && needsRx && (
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-dashed border-gold-strong/60 bg-gold-soft p-5 sm:p-7">
                <div><p className="text-lg font-bold">Your lenses need a prescription</p><p className="text-sm text-muted">Add it now, or send a photo on WhatsApp after you place the order.</p></div>
                <Button to="/prescription" variant="gold"><ScanLine className="h-4 w-4" />Add prescription</Button>
              </section>
            )}
          </div>

          <aside className="rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-[168px]">
            <h2 className="text-lg font-bold">Order summary</h2>
            <ul className="mt-2 divide-y divide-line">{cart.map((it) => <CartLine key={it.key} it={it} editable={false} />)}</ul>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4"><span className="font-bold">Total</span><Price amount={subtotal} className="text-2xl font-bold" /></div>
            <p className="mt-1 text-xs text-muted">Delivery and payment are confirmed with you on WhatsApp.</p>
            <Button type="submit" variant="whatsapp" size="lg" full className="mt-5"><WhatsAppIcon className="h-5 w-5" />Place order on WhatsApp</Button>
          </aside>
        </form>
      </div>
    </>
  );
}
