import { useState } from 'react';
import { CalendarCheck, ClipboardList, Clock, Glasses, UserCheck } from 'lucide-react';
import { SHOP } from '../config';
import { openWhatsApp } from '../lib/whatsapp';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Accordion, Breadcrumbs, PageHero, SectionHead } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

const REASONS = ['Routine eye test', 'New glasses', 'Contact lens fitting', 'Child’s eye test', 'Headaches or blurry vision', 'Updating my prescription'];
const SLOTS = ['Morning (10am – 12pm)', 'Afternoon (12pm – 4pm)', 'Evening (4pm – 8pm)'];
const today = () => new Date().toISOString().slice(0, 10);

export default function EyeTest() {
  useTitle('Book an eye test');
  const [f, setF] = useState({ name: '', phone: '', date: '', slot: SLOTS[0], reasons: [], note: '' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Please enter your name';
    if (f.phone.replace(/\D/g, '').length < 7) er.phone = 'Please enter a valid phone number';
    if (!f.date) er.date = 'Please choose a date';
    setErr(er);
    if (Object.keys(er).length) return;
    openWhatsApp([
      `Hello ${SHOP.name}, I would like to book an eye test.`, '',
      `Name: ${f.name}`, `Phone: ${f.phone}`,
      `Preferred date: ${new Date(f.date + 'T00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
      `Preferred time: ${f.slot}`,
      f.reasons.length ? `Reason: ${f.reasons.join(', ')}` : '',
      f.note ? `Note: ${f.note}` : '', '', 'Please confirm the appointment. Thank you!',
    ].filter(Boolean).join('\n'));
  };

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Eye tests' }]} />
      <PageHero eyebrow="Eye tests" title="Book an eye test">Choose a day and time that suits you. We’ll confirm your appointment with you on WhatsApp.</PageHero>

      <div className="container-x grid items-start gap-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-16">
        <form onSubmit={submit} noValidate className="min-w-0 rounded-3xl border border-line bg-card p-5 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold">Your appointment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1 block text-sm font-semibold">Full name *</span><input className="field" value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!err.name} />{err.name && <span className="mt-1 block text-sm text-[#c0262d]">{err.name}</span>}</label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">WhatsApp / phone *</span><input className="field" value={f.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel" aria-invalid={!!err.phone} />{err.phone && <span className="mt-1 block text-sm text-[#c0262d]">{err.phone}</span>}</label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">Preferred date *</span><input type="date" min={today()} className="field" value={f.date} onChange={(e) => set('date', e.target.value)} aria-invalid={!!err.date} />{err.date && <span className="mt-1 block text-sm text-[#c0262d]">{err.date}</span>}</label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">Preferred time</span><select className="field" value={f.slot} onChange={(e) => set('slot', e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <fieldset className="mt-6 min-w-0">
            <legend className="mb-2 text-sm font-semibold">What’s it for? (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {REASONS.map((r) => {
                const on = f.reasons.includes(r);
                return <label key={r} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${on ? 'border-gold-strong bg-gold-soft' : 'border-line hover:border-gold-strong/60'}`}><input type="checkbox" className="sr-only" checked={on} onChange={() => set('reasons', on ? f.reasons.filter((x) => x !== r) : [...f.reasons, r])} />{r}</label>;
              })}
            </div>
          </fieldset>
          <label className="mt-6 block"><span className="mb-1 block text-sm font-semibold">Anything else? (optional)</span><textarea className="field" rows={3} value={f.note} onChange={(e) => set('note', e.target.value)} /></label>
          <Button type="submit" variant="whatsapp" size="lg" full className="mt-7"><WhatsAppIcon className="h-5 w-5" />Request appointment on WhatsApp</Button>
          <p className="mt-3 text-center text-xs text-muted">Your appointment is only booked once we confirm it with you.</p>
        </form>

        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Opening hours</h2>
            <dl className="space-y-2">{SHOP.hours.map(([d, h]) => <div key={d} className="flex justify-between border-b border-line pb-2 last:border-0"><dt className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4 text-gold-strong" />{d}</dt><dd className="text-muted">{h}</dd></div>)}</dl>
          </div>
          <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Please bring</h2>
            <ul className="space-y-3 text-[0.9375rem]">
              {['Your current glasses or contact lenses', 'Your latest prescription, if you have it', 'A list of any medicines you take'].map((t) => <li key={t} className="flex items-start gap-3"><ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-gold-strong" />{t}</li>)}
            </ul>
          </div>
        </div>
      </div>

      <section className="border-y border-line bg-surface">
        <div className="container-x section">
          <SectionHead eyebrow="What to expect" title="Your visit, step by step" />
          <ol className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {[[UserCheck, 'A friendly chat', 'We ask about your eyes, health and how you use them day to day.'], [CalendarCheck, 'The eye examination', 'Your sight and eye health are checked with clear explanations along the way.'], [Glasses, 'Choose your frames', 'If you need glasses, we help you pick a pair that suits you and your prescription.']].map(([Icon, t, d], i) => (
              <li key={t} className="rounded-3xl border border-line bg-card p-6 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-soft text-gold-strong"><Icon className="h-6 w-6" /></span>
                <p className="mt-4 text-sm font-semibold text-gold-strong">Step {i + 1}</p>
                <h3 className="text-xl font-bold">{t}</h3><p className="mt-1.5 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x section">
        <SectionHead eyebrow="Questions" title="Before you book" />
        <Accordion className="max-w-3xl" items={[
          { q: 'How long does an eye test take?', a: 'Plan for around 30 to 45 minutes so we can take our time. Contact lens fittings can take a little longer.' },
          { q: 'Do I need an appointment?', a: 'We recommend booking so there is no waiting. You can also message us on WhatsApp and we will do our best to fit you in.' },
          { q: 'Can children have an eye test?', a: 'Yes. Mention it when you book so we can allow enough time.' },
        ]} />
      </section>
    </>
  );
}
