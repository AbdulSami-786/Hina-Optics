import { Eye, Glasses, Sparkles } from 'lucide-react';
import { SHOP } from '../config';
import { getProduct } from '../lib/catalog';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Breadcrumbs, PageHero, ProductImage, SectionHead } from '../components/ui/Bits';
import ContactArt from '../components/ContactArt';

export default function About() {
  useTitle('About us');
  const a = getProduct('lumia');
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About us' }]} />
      <PageHero
        eyebrow="About us"
        title="See better. Look better."
        image={<div className="w-80 overflow-hidden rounded-3xl border border-line bg-white shadow-xl"><ProductImage base={a.variants[1].images[1]} alt="" small /></div>}
      >
        {SHOP.name} is an eyewear shop for people who want to see clearly and look great doing it — powered glasses, sunglasses and contact lenses, with friendly help every step of the way.
      </PageHero>

      <section className="container-x section">
        <SectionHead eyebrow="What we do" title="Three things, done well" />
        <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
          {[[Glasses, 'Powered glasses', 'Frames in acetate and metal with single vision, bifocal and varifocal lenses made to your prescription.'], [Sparkles, 'Sunglasses', 'Tints, gradients and mirrors in shapes that suit you — with prescription lenses available.'], [Eye, 'Contact lenses', 'Daily, monthly, toric and multifocal lenses, plus solutions and cases.']].map(([Icon, t, d]) => (
            <div key={t} className="rounded-3xl border border-line bg-card p-7 sm:p-8">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold-soft text-gold-strong"><Icon className="h-7 w-7" /></span>
              <h3 className="mt-5 text-xl font-bold">{t}</h3><p className="mt-2 text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-x section grid items-center gap-10 lg:grid-cols-2">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">Our promise</p>
            <h2 className="heading-display text-4xl sm:text-5xl">Eye care that’s easy</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">Choosing glasses should not be confusing. That’s why we show every frame from every angle, explain lens options in plain words, read your prescription for you, and show prices in your own currency. And if you’d rather talk to a person, we’re one WhatsApp message away.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Button to="/glasses" variant="primary">Shop glasses</Button><Button to="/stores" variant="outline">Visit our store</Button></div>
          </div>
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-line bg-white shadow-xl"><ContactArt tone="gold" /></div>
        </div>
      </section>
    </>
  );
}
