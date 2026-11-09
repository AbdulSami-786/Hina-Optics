import { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SHOP } from '../config';
import { openWhatsApp, waLink } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Breadcrumbs, PageHero } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

export default function Contact() {
  useTitle('Contact us');
  const [f, setF] = useState({ name: '', phone: '', message: '' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Please enter your name';
    if (f.message.trim().length < 3) er.message = 'Please write a message';
    setErr(er);
    if (Object.keys(er).length) return;
    openWhatsApp(`Hello ${SHOP.name}, I'm ${f.name}${f.phone ? ` (${f.phone})` : ''}.\n\n${f.message}`);
  };
  const cards = [
    [Phone, 'Call us', SHOP.phoneDisplay, `tel:${SHOP.phoneDisplay.replace(/\s/g, '')}`],
    [Mail, 'Email', SHOP.email, `mailto:${SHOP.email}`],
    [MapPin, 'Visit', SHOP.address, '/stores'],
    [Clock, 'Hours', SHOP.hours.map(([d, h]) => `${d} ${h}`).join(' · '), null],
  ];
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact us' }]} />
      <PageHero eyebrow="Contact" title="We’re here to help">Message us on WhatsApp for the quickest reply, or use any of the options below.</PageHero>
      <div className="container-x grid items-start gap-10 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-16">
        <div className="space-y-4">
          <Button href={waLink(`Hi ${SHOP.name}!`)} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg" full><WhatsAppIcon className="h-6 w-6" />Chat on WhatsApp</Button>
          {cards.map(([Icon, t, d, href]) => {
            const body = <><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-strong"><Icon className="h-5 w-5" /></span><span className="min-w-0"><span className="block font-bold">{t}</span><span className="block text-muted">{d}</span></span></>;
            const cls = 'flex items-center gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5';
            return href ? <a key={t} href={href} className={`${cls} transition hover:border-gold-strong`}>{body}</a> : <div key={t} className={cls}>{body}</div>;
          })}
        </div>
        <form onSubmit={submit} noValidate className="rounded-3xl border border-line bg-card p-5 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold">Send us a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1 block text-sm font-semibold">Name *</span><input className="field" value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!err.name} />{err.name && <span className="mt-1 block text-sm text-[#c0262d]">{err.name}</span>}</label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">Phone</span><input className="field" value={f.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel" /></label>
            <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Message *</span><textarea className="field" rows={5} value={f.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!err.message} />{err.message && <span className="mt-1 block text-sm text-[#c0262d]">{err.message}</span>}</label>
          </div>
          <Button type="submit" variant="gold" size="lg" full className="mt-6">Send via WhatsApp</Button>
        </form>
      </div>
    </>
  );
}
