import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Info, ShoppingBag } from 'lucide-react';
import { CONTACT_KINDS, CONTACT_LENSES } from '../lib/catalog';
import { useShop } from '../context/ShopContext';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import ContactArt from '../components/ContactArt';
import { Breadcrumbs, PageHero } from '../components/ui/Bits';

function Card({ p }) {
  const { addToCart } = useShop();
  const [done, setDone] = useState(false);
  const add = () => {
    addToCart({
      key: `cl|${p.id}`, kind: 'contact', productId: p.id, name: p.name, variant: p.pack, tone: p.tone, to: '/contact-lenses', unit: p.price,
      lines: p.kind === 'Care' ? [] : ['Please send your contact-lens prescription on WhatsApp'],
    });
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition hover:border-gold-strong hover:shadow-lg">
      <div className="aspect-[4/3] bg-white"><ContactArt tone={p.tone} label={p.name} /></div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-strong">{p.kind}</p>
          <h3 className="mt-1 text-lg font-bold">{p.name}</h3>
          <p className="text-sm text-muted">{p.pack}</p>
        </div>
        <p className="text-sm leading-relaxed text-muted">{p.blurb}</p>
        <ul className="flex flex-wrap gap-1.5">{p.tags.map((t) => <li key={t} className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium">{t}</li>)}</ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <Price amount={p.price} className="text-xl font-bold" />
          <Button size="sm" variant={done ? 'soft' : 'gold'} onClick={add}>{done ? <><Check className="h-4 w-4" />Added</> : <><ShoppingBag className="h-4 w-4" />Add</>}</Button>
        </div>
      </div>
    </article>
  );
}

export default function ContactLenses() {
  useTitle('Contact lenses');
  const [sp, setSp] = useSearchParams();
  const kind = CONTACT_KINDS.includes(sp.get('kind')) ? sp.get('kind') : 'All';
  const list = kind === 'All' ? CONTACT_LENSES : CONTACT_LENSES.filter((p) => p.kind === kind);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact lenses' }]} />
      <PageHero eyebrow="Contact lenses" title="Comfortable, clear, hassle-free">
        Daily, monthly, toric and multifocal lenses, plus everything for lens care. Add what you need and send your contact-lens prescription with your order.
      </PageHero>
      <div className="container-x py-10 sm:py-14">
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Lens type">
          {CONTACT_KINDS.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setSp(k === 'All' ? {} : { kind: k }, { replace: true })} className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${kind === k ? 'border-ink bg-inverse text-on-inverse' : 'border-line bg-card hover:border-gold-strong'}`}>{k}</button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6">{list.map((p) => <Card key={p.id} p={p} />)}</div>

        <aside className="mt-12 flex gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <Info className="mt-0.5 h-6 w-6 shrink-0 text-gold-strong" />
          <div className="text-[0.9375rem] leading-relaxed">
            <p className="font-bold">Contact lens prescriptions are different from glasses prescriptions.</p>
            <p className="mt-1 text-muted">They also include the lens curve and diameter. Send us your contact-lens prescription on WhatsApp, or <Link to="/eye-test" className="font-semibold text-gold-strong underline">book a fitting</Link> if you don’t have one yet.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
