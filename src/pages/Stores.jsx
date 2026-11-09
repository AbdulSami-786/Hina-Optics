import { CalendarCheck, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { SHOP } from '../config';
import { waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Breadcrumbs, PageHero } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

export default function Stores() {
  useTitle('Find a store');
  const q = encodeURIComponent(SHOP.mapQuery);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Stores' }]} />
      <PageHero eyebrow="Stores" title="Find a store">Visit us to try frames on, get your eyes tested and collect your glasses.</PageHero>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[26rem_1fr] lg:py-14">
        <article className="rounded-3xl border border-line bg-card p-6 sm:p-8">
          <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-strong">Main store</span>
          <h2 className="heading-display mt-4 text-4xl">{SHOP.name}</h2>
          <ul className="mt-6 space-y-4 text-[0.9375rem]">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" />{SHOP.address}</li>
            <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" /><a href={`tel:${SHOP.phoneDisplay.replace(/\s/g, '')}`} className="hover:underline">{SHOP.phoneDisplay}</a></li>
            <li className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" />
              <dl className="grid flex-1 grid-cols-[auto_1fr] gap-x-6 gap-y-1">{SHOP.hours.map(([d, h]) => <div key={d} className="contents"><dt className="font-semibold">{d}</dt><dd className="text-muted">{h}</dd></div>)}</dl></li>
          </ul>
          <div className="mt-7 grid gap-3">
            <Button href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer" variant="primary"><Navigation className="h-4 w-4" />Get directions</Button>
            <Button to="/eye-test" variant="gold"><CalendarCheck className="h-4 w-4" />Book an eye test</Button>
            <Button href={waLink(`Hi ${SHOP.name}, I would like to visit the store.`)} target="_blank" rel="noopener noreferrer" variant="whatsapp"><WhatsAppIcon className="h-5 w-5" />WhatsApp us</Button>
          </div>
        </article>
        <iframe title={`Map of ${SHOP.name}`} loading="lazy" className="h-[26rem] w-full rounded-3xl border border-line lg:h-full lg:min-h-[32rem]" src={`https://www.google.com/maps?q=${q}&output=embed`} />
      </div>
    </>
  );
}
