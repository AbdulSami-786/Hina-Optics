import { Link } from 'react-router-dom';
import { ArrowRight, BellRing } from 'lucide-react';
import { OFFERS, SHOP } from '../config';
import { waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Breadcrumbs, PageHero } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

export default function Offers() {
  useTitle('Offers');
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Offers' }]} />
      <PageHero eyebrow="Offers" title="Current offers">Ask us on WhatsApp how to claim any offer with your order.</PageHero>
      <div className="container-x py-10 sm:py-14">
        <div className="grid gap-5 sm:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] lg:gap-6">
          {OFFERS.map((o) => (
            <article key={o.id} className="group flex flex-col rounded-3xl border border-line bg-card p-7 transition hover:border-gold-strong hover:shadow-xl sm:p-8">
              <span className="w-fit rounded-full bg-gold-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-strong">{o.tag}</span>
              <h2 className="heading-display mt-5 text-4xl">{o.title}</h2>
              <p className="mt-3 flex-1 text-muted">{o.text}</p>
              <Link to={o.to} className="mt-6 inline-flex items-center gap-1.5 font-semibold">{o.cta}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl bg-inverse p-8 text-on-inverse sm:flex-row sm:items-center sm:p-10">
          <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-on-gold"><BellRing className="h-6 w-6" /></span>
            <div><p className="heading-display text-3xl">Never miss an offer</p><p className="mt-1 opacity-80">Message us “offers” on WhatsApp and we’ll let you know when new ones start.</p></div></div>
          <Button href={waLink(`Hi ${SHOP.name}, please send me your latest offers.`)} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg"><WhatsAppIcon className="h-5 w-5" />Message “offers”</Button>
        </div>
      </div>
    </>
  );
}
