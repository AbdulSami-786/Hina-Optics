import { Eye, Glasses, Globe2, MapPin, MessageCircle, ScanLine, Store, Tag } from 'lucide-react';
import { OFFERS, SHOP } from '../config';
import { CONTACT_LENSES, PRODUCTS, getProduct } from '../lib/catalog';
import { waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import Carousel from '../components/Carousel';
import ProductCard from '../components/ProductCard';
import ContactArt from '../components/ContactArt';
import { ArrowLink, CenterTitle, ProductImage } from '../components/ui/Bits';
import { Link } from 'react-router-dom';

const pick = (ids) => ids.map(getProduct).filter(Boolean);
const cheapest = Math.min(...PRODUCTS.filter((p) => p.type === 'glasses').map((p) => p.price));

/* 1 — "Book your appointment today" block with four pill buttons */
function Book() {
  return (
    <section className="bg-surface">
      <div className="container-x py-14 text-center sm:py-20 lg:py-24">
        <h1 className="heading-display text-[2.5rem] text-gold-strong sm:text-6xl lg:text-[4.25rem]">Book your eye test today</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">See better. Look better. Pick a time, send your prescription or order straight on WhatsApp.</p>
        <div className="mx-auto mt-9 flex max-w-5xl flex-col items-stretch justify-center gap-4 sm:mt-11 sm:flex-row sm:flex-wrap sm:items-center">
          <Button to="/eye-test" variant="dark" size="lg">Book an eye test</Button>
          <Button to="/eye-test" variant="dark" size="lg">Book a contact lens fitting</Button>
          <Button to="/prescription" variant="dark" size="lg">Upload your prescription</Button>
          <Button href={waLink(`Hi ${SHOP.name}!`)} target="_blank" rel="noopener noreferrer" variant="dark" size="lg">Order on WhatsApp</Button>
        </div>
      </div>
    </section>
  );
}

/* 2 — Why choose us: four light cards, icon + text + link */
function Why() {
  const items = [
    [Tag, 'Great offers', 'Browse offers', '/offers'],
    [ScanLine, 'Prescription made easy', 'Upload prescription', '/prescription'],
    [Globe2, 'Prices in your currency', 'How it works', '/help'],
    [MessageCircle, 'Real help on WhatsApp', 'Chat with us', null],
  ];
  return (
    <section className="container-x py-12 sm:py-16">
      <CenterTitle className="!mb-8">Why choose Hina Optics?</CenterTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([Icon, t, l, to]) => (
          <div key={t} className="flex items-center gap-5 rounded-xl bg-surface p-6">
            <Icon className="h-11 w-11 shrink-0" strokeWidth={1.6} />
            <div className="min-w-0">
              <p className="text-lg leading-snug">{t}</p>
              {to ? <ArrowLink to={to} className="mt-1">{l}</ArrowLink> : <ArrowLink href={waLink(`Hi ${SHOP.name}!`)} target="_blank" rel="noopener noreferrer" className="mt-1">{l}</ArrowLink>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* 3 — Product carousels */
function Frames() {
  const list = pick(['charlotte', 'bond', 'linda', 'parrot', 'celine', 'felix', 'mount', 'ruby', 'amelia', 'sofia']);
  const sun = pick(['andrew', 'garfield', 'lumia', 'monaco', 'bevis', 'max', 'tom', 'karl']);
  return (
    <>
      <section className="border-t border-line">
        <div className="container-x py-14 sm:py-20">
          <CenterTitle sub="Explore our most popular styles in acetate and metal. There’s sure to be something for you.">Our freshest frames</CenterTitle>
          <Carousel label="Freshest frames">{list.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}</Carousel>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row">
            <Button to="/glasses" variant="outline" size="lg">Browse glasses</Button>
            <Button to="/sunglasses" variant="outline" size="lg">Browse prescription sunglasses</Button>
          </div>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="container-x py-14 sm:py-20">
          <CenterTitle sub="Tints, gradients and mirrors — add your prescription to any pair.">Sunglasses for every season</CenterTitle>
          <Carousel label="Sunglasses">{sun.map((p) => <ProductCard key={p.id} product={p} />)}</Carousel>
          <div className="mt-10 flex justify-center"><Button to="/sunglasses" variant="outline" size="lg">Browse sunglasses</Button></div>
        </div>
      </section>
    </>
  );
}

function ContactCard({ p }) {
  return (
    <Link to="/contact-lenses" className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card transition hover:border-gold-strong hover:shadow-md">
      <div className="aspect-[4/3] bg-white p-2"><ContactArt tone={p.tone} label={p.name} /></div>
      <div className="flex flex-1 flex-col gap-1 border-t border-line p-4">
        <h3 className="text-base font-bold group-hover:text-gold-strong">{p.name}</h3>
        <p className="text-[0.8125rem] text-muted">{p.kind === 'Care' ? 'Lens care' : `${p.kind} lenses`} · {p.pack}</p>
        <Price amount={p.price} className="mt-2 text-base font-bold" />
      </div>
    </Link>
  );
}

function Lenses() {
  return (
    <section className="border-t border-line">
      <div className="container-x py-14 sm:py-20">
        <CenterTitle sub="Looking for great-value contact lenses? You’ve come to the right place — order yours on WhatsApp.">Our best-loved contact lenses</CenterTitle>
        <Carousel label="Contact lenses">{CONTACT_LENSES.slice(0, 6).map((p) => <ContactCard key={p.id} p={p} />)}</Carousel>
        <div className="mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row">
          <Button to="/contact-lenses" variant="outline" size="lg">Shop contact lenses</Button>
          <Button to="/prescription" variant="outline" size="lg">Upload prescription</Button>
        </div>
      </div>
    </section>
  );
}

/* 4 — Grey band with two highlights */
function Highlights() {
  return (
    <section className="bg-surface">
      <div className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-0">
        <div className="flex items-center gap-6 lg:pr-12">
          <Glasses className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" strokeWidth={2.2} />
          <div>
            <h2 className="heading-display text-[1.75rem] sm:text-3xl">Complete glasses from <Price amount={cheapest + 15} /></h2>
            <p className="mt-3 text-lg text-muted">Stylish frames with single vision lenses, made to your prescription.</p>
            <ArrowLink to="/glasses" className="mt-4">Find out more</ArrowLink>
          </div>
        </div>
        <div className="flex items-center gap-6 lg:border-l lg:border-line lg:pl-12">
          <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" aria-hidden="true"><path d="M14 50C6 40 14 14 40 8c8 0 14 2 14 2s2 6 0 14C48 48 28 60 14 50Z" /><path d="M18 46 46 18" /></svg>
          <div>
            <h2 className="heading-display text-[1.75rem] sm:text-3xl">Contact lens fitting</h2>
            <p className="mt-3 text-lg text-muted">New to contact lenses? We’ll help you find a pair that feels comfortable and suits your eyes.</p>
            <ArrowLink to="/eye-test" className="mt-4">Find out more</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 5 — Top offers: alternating text / image rows */
function Tile({ product, v = 0, shot = 0, className = '' }) {
  return (
    <Link to={`/product/${product.id}${v ? `?v=${v}` : ''}`} className={`block overflow-hidden rounded-2xl border border-line bg-white ${className}`} aria-label={product.name}>
      <ProductImage base={product.variants[v].images[shot]} alt={product.name} small />
    </Link>
  );
}

function OfferRow({ eyebrow, title, text, link, to, flip = false, children }) {
  return (
    <div className="grid items-center gap-8 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
      <div className={`${flip ? 'lg:order-2' : ''} max-w-xl`}>
        <p className="text-sm uppercase tracking-wide text-muted">{eyebrow}</p>
        <h3 className="heading-display mt-2 text-[1.875rem] sm:text-4xl">{title}</h3>
        <p className="mt-5 text-lg leading-relaxed text-muted">{text}</p>
        <ArrowLink to={to} className="mt-6">{link}</ArrowLink>
      </div>
      <div className={flip ? 'lg:order-1' : ''}>{children}</div>
    </div>
  );
}

function TopOffers() {
  const [a, b, c, d, e] = pick(['charlotte', 'andrew', 'lumia', 'drew', 'monaco']);
  const o = OFFERS;
  return (
    <section className="border-t border-line">
      <div className="container-x py-14 sm:py-20">
        <CenterTitle sub="From glasses to contact lenses, here are some top offers from Hina Optics.">Top offers</CenterTitle>
        <OfferRow eyebrow="Offer" title={o[1].title} text={o[1].text} link={o[1].cta} to={o[1].to}>
          <div className="grid grid-cols-2 gap-4"><Tile product={a} /><Tile product={b} v={2} /></div>
        </OfferRow>
        <OfferRow flip eyebrow="Just in" title="New colours in bold acetate" text="Rich tortoiseshells, crystal tones and deep colours in comfortable, modern shapes. Every frame is shown from the front, angle and side." link="Browse glasses" to="/glasses?sort=new">
          <Tile product={c} v={1} shot={1} className="[&_img]:p-4" />
        </OfferRow>
        <OfferRow eyebrow="Just in" title="Light, slim metal frames" text="Fine metal frames and aviator sunglasses for a clean, lightweight look. Add your prescription to any pair." link="Browse metal frames" to="/glasses?material=Metal">
          <div className="grid grid-cols-2 gap-4"><Tile product={d} /><Tile product={e} v={1} /></div>
        </OfferRow>
      </div>
    </section>
  );
}

/* 6 — Other ways we can help: three white cards on grey */
function RxArt() {
  return (
    <div className="grid h-full place-items-center bg-gold-soft p-6" aria-hidden="true">
      <div className="w-full max-w-[17rem] rotate-[-2deg] rounded-xl bg-white p-4 text-[#222] shadow-lg">
        <p className="font-brand text-[11px] font-semibold tracking-widest">PRESCRIPTION</p>
        <div className="mt-2 grid grid-cols-4 gap-y-1 text-[12px]">
          {['', 'SPH', 'CYL', 'AXIS', 'OD', '-2.00', '-0.75', '180', 'OS', '-1.75', '-0.50', '10'].map((t, i) => <span key={i} className={i < 4 ? 'font-bold text-[#8a6510]' : i % 4 === 0 ? 'font-semibold' : 'font-mono'}>{t}</span>)}
        </div>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold"><ScanLine className="h-3 w-3" />AUTO-FILLED</p>
      </div>
    </div>
  );
}

function Help() {
  const cards = [
    { art: <RxArt />, t: 'Upload your prescription', d: 'Take a photo of your prescription and we read the numbers for you — SPH, CYL, AXIS, ADD and PD. You check them, then send.', l: 'Upload prescription', to: '/prescription' },
    { art: <div className="h-full bg-white p-2"><ContactArt tone="gold" /></div>, t: 'Contact lenses', d: 'Daily, monthly, toric and multifocal lenses, plus solutions and cases. Send your contact lens prescription with your order.', l: 'Shop contact lenses', to: '/contact-lenses' },
    { art: <div className="grid h-full place-items-center bg-gold-soft text-gold-strong"><Store className="h-16 w-16" strokeWidth={1.4} /></div>, t: 'Visit our store', d: 'Come in to try frames on, get your eyes tested and collect your glasses. Opening hours and directions are on our stores page.', l: 'Find a store', to: '/stores' },
  ];
  return (
    <section className="bg-surface">
      <div className="container-x py-14 sm:py-20">
        <CenterTitle>Other ways we can help</CenterTitle>
        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <article key={c.t} className="flex flex-col overflow-hidden rounded-xl bg-card">
              <div className="aspect-[16/9] overflow-hidden">{c.art}</div>
              <div className="flex flex-1 flex-col p-7">
                <h3 className="text-xl font-medium">{c.t}</h3>
                <p className="mt-4 flex-1 text-lg leading-relaxed text-muted">{c.d}</p>
                <ArrowLink to={c.to} className="mt-8">{c.l}</ArrowLink>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <p className="inline-flex items-center gap-2 text-muted"><MapPin className="h-4 w-4" />{SHOP.address}</p>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useTitle('');
  return (
    <>
      <Book />
      <Why />
      <Frames />
      <Lenses />
      <Highlights />
      <TopOffers />
      <Help />
    </>
  );
}
