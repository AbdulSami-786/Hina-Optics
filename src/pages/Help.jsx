import { FAQ } from '../lib/faq';
import { SHOP } from '../config';
import { waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Accordion, Breadcrumbs, PageHero } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

export default function Help() {
  useTitle('Help centre');
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Help' }]} />
      <PageHero eyebrow="Help centre" title="How can we help?">Quick answers about ordering, prescriptions, prices and lenses.</PageHero>
      <div className="container-x max-w-4xl space-y-12 py-10 sm:py-14">
        {FAQ.map((g) => (
          <section key={g.group} aria-labelledby={`g-${g.group}`}>
            <h2 id={`g-${g.group}`} className="heading-display mb-4 text-3xl">{g.group}</h2>
            <Accordion items={g.items} />
          </section>
        ))}
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-surface p-7 sm:flex-row sm:items-center sm:p-9">
          <div><p className="heading-display text-3xl">Still need help?</p><p className="mt-1 text-muted">Message us and a real person will reply.</p></div>
          <Button href={waLink(`Hi ${SHOP.name}, I need some help.`)} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg"><WhatsAppIcon className="h-5 w-5" />Chat on WhatsApp</Button>
        </div>
      </div>
    </>
  );
}
