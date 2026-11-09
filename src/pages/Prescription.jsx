import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Camera, Check, CheckCircle2, FileText, Loader2, ScanLine, Share2, ShieldCheck, Upload, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useLocale } from '../context/LocaleContext';
import { ADD_OPTIONS, AXIS_OPTIONS, CYL_OPTIONS, PD_HALF_OPTIONS, PD_OPTIONS, SPH_OPTIONS, emptyRx, readPrescription } from '../lib/rx';
import { fmtRx, hasRx, openWhatsApp } from '../lib/whatsapp';
import { SHOP } from '../config';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import { Breadcrumbs, PageHero } from '../components/ui/Bits';
import { WhatsAppIcon } from '../components/ui/icons';

const LENS_TYPES = ['Single vision', 'Bifocal', 'Varifocal (progressive)', 'Reading glasses', 'Not sure'];

function Sel({ label, value, onChange, options, filled, hint }) {
  const opts = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted">
        {label}{filled && <ScanLine className="h-3.5 w-3.5 text-gold-strong" aria-label="Filled from your photo" />}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`field px-2.5 tabular-nums ${filled ? 'field-filled' : ''}`}>
        <option value="">{hint || '—'}</option>
        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function EyeCard({ title, sub, eye, side, set, filled }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between"><h3 className="font-bold">{title}</h3><span className="text-xs text-muted">{sub}</span></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Sel label="SPH" value={eye.sph} onChange={(v) => set(side, 'sph', v)} options={SPH_OPTIONS} filled={filled[`${side}.sph`]} />
        <Sel label="CYL" value={eye.cyl} onChange={(v) => set(side, 'cyl', v)} options={CYL_OPTIONS} filled={filled[`${side}.cyl`]} />
        <Sel label="Axis" value={eye.axis} onChange={(v) => set(side, 'axis', v)} options={AXIS_OPTIONS} filled={filled[`${side}.axis`]} />
        <Sel label="ADD" value={eye.add} onChange={(v) => set(side, 'add', v)} options={ADD_OPTIONS} filled={filled[`${side}.add`]} />
      </div>
      {eye.cyl && !eye.axis && <p className="mt-3 flex items-center gap-2 text-sm text-[#b45309] dark:text-amber-400"><AlertTriangle className="h-4 w-4 shrink-0" />A cylinder value needs an axis too.</p>}
    </div>
  );
}

export default function Prescription() {
  useTitle('Upload your prescription');
  const { savedRx, setSavedRx } = useShop();
  const { country } = useLocale();
  const [rx, setRx] = useState(() => ({ ...emptyRx(), ...(savedRx || {}) }));
  const [filled, setFilled] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('idle'); // idle | reading | done | error
  const [progress, setProgress] = useState({ pct: 0, stage: '' });
  const [found, setFound] = useState(0);
  const [rawText, setRawText] = useState('');
  const [drag, setDrag] = useState(false);
  const [saved, setSaved] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const camRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  useEffect(() => { setCanShare(!!navigator.canShare && !!file && navigator.canShare({ files: [file] })); }, [file]);

  const setEye = (side, key, val) => {
    setRx((r) => ({ ...r, [side]: { ...r[side], [key]: val } }));
    setFilled((f) => ({ ...f, [`${side}.${key}`]: false }));
    setSaved(false);
  };
  const setField = (key, val) => { setRx((r) => ({ ...r, [key]: val })); setFilled((f) => ({ ...f, [key]: false })); setSaved(false); };

  const handleFile = async (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setStatus('error'); setRawText(''); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus('reading');
    setProgress({ pct: 0, stage: 'Getting the reader ready' });
    setSaved(false);
    try {
      const { text, parsed } = await readPrescription(f, (pct, stage) => setProgress((p) => ({ pct: pct ?? p.pct, stage })));
      setRawText(text);
      setFound(parsed.found);
      const mark = {};
      setRx((r) => {
        const next = { ...r, right: { ...r.right }, left: { ...r.left } };
        for (const side of ['right', 'left']) for (const k of ['sph', 'cyl', 'axis', 'add']) {
          let val = parsed[side][k];
          if (k === 'axis' && val === '0') val = '180';
          if (val) { next[side][k] = val; mark[`${side}.${k}`] = true; }
        }
        if (parsed.pdMode === 'dual' && parsed.pdR) { next.pdMode = 'dual'; next.pdR = parsed.pdR; next.pdL = parsed.pdL; mark.pdR = mark.pdL = true; }
        else if (parsed.pd) { next.pdMode = 'single'; next.pd = parsed.pd; mark.pd = true; }
        if (parsed.right.add || parsed.left.add) next.type = 'Varifocal (progressive)';
        return next;
      });
      setFilled(mark);
      setStatus('done');
    } catch (e) {
      console.error(e);
      setStatus('error');
    }
  };

  const clearPhoto = () => { setFile(null); setPreview(''); setStatus('idle'); setFilled({}); setRawText(''); setFound(0); if (fileRef.current) fileRef.current.value = ''; };

  const message = () => [
    `Hello ${SHOP.name}, here is my prescription.`, '',
    rx.name && `Name: ${rx.name}`, rx.phone && `Phone: ${rx.phone}`, `Country: ${country.name}`, '',
    fmtRx(rx), rx.notes && `\nNotes: ${rx.notes}`,
    file ? '\nI will send a photo of my prescription in this chat.' : '',
  ].filter((x) => x !== false && x !== '').join('\n');

  const save = () => { setSavedRx(rx); setSaved(true); };
  const send = () => { setSavedRx(rx); setSaved(true); openWhatsApp(message()); };
  const share = async () => { try { await navigator.share({ files: [file], text: message() }); } catch { /* cancelled */ } };

  const none = !hasRx(rx);
  const filledCount = Object.values(filled).filter(Boolean).length;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Prescription' }]} />
      <PageHero eyebrow="Smart prescription" title="Upload your prescription">
        Take a photo of your prescription and we’ll read it and fill in the form for you. Check the numbers, then save them or send them to us on WhatsApp.
      </PageHero>

      <div className="container-x grid items-start gap-8 py-10 lg:grid-cols-[5fr_7fr] lg:gap-12 lg:py-14">
        {/* ---------- upload ---------- */}
        <section aria-labelledby="up-h" className="lg:sticky lg:top-[168px]">
          <h2 id="up-h" className="mb-4 flex items-center gap-3 text-xl font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-inverse text-sm text-on-inverse">1</span>Add a photo <span className="text-sm font-normal text-muted">(optional)</span></h2>

          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]); }}
              className={`rounded-3xl border-2 border-dashed p-8 text-center transition ${drag ? 'border-gold-strong bg-gold-soft' : 'border-line bg-surface'}`}
            >
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-on-gold"><Upload className="h-7 w-7" /></span>
              <p className="mt-4 text-lg font-bold">Drop your prescription here</p>
              <p className="mt-1 text-sm text-muted">JPG, PNG or a screenshot. Good light, text flat and sharp.</p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Button variant="primary" onClick={() => fileRef.current?.click()}><FileText className="h-4 w-4" />Choose a file</Button>
                <Button variant="soft" onClick={() => camRef.current?.click()}><Camera className="h-4 w-4" />Take a photo</Button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleFile(e.target.files?.[0])} aria-label="Choose a prescription image" />
              <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => handleFile(e.target.files?.[0])} aria-label="Take a photo of your prescription" />
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-line bg-card">
              <div className="relative bg-surface">
                <img src={preview} alt="Your prescription" className="max-h-80 w-full object-contain" />
                <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/70 text-white hover:bg-black"><X className="h-5 w-5" /></button>
                {status === 'reading' && <div className="absolute inset-0 grid place-items-center bg-black/45"><div className="h-0.5 w-full animate-pulse bg-gold shadow-[0_0_18px_4px_var(--gold)]" /></div>}
              </div>
              <div className="p-5" aria-live="polite">
                {status === 'reading' && (
                  <>
                    <p className="flex items-center gap-2 font-semibold"><Loader2 className="h-4 w-4 animate-spin" />{progress.stage}…</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gold transition-all" style={{ width: `${Math.max(6, progress.pct)}%` }} /></div>
                    <p className="mt-2 text-xs text-muted">The first time can take a few seconds while the reader loads.</p>
                  </>
                )}
                {status === 'done' && (filledCount > 0 ? (
                  <p className="flex items-start gap-2 font-semibold"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1fa855]" />We filled in {filledCount} {filledCount === 1 ? 'field' : 'fields'}. Please check them against your prescription.</p>
                ) : (
                  <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309] dark:text-amber-400" />We couldn’t read the numbers clearly. Try a sharper, brighter photo — or fill the form in by hand.</p>
                ))}
                {status === 'error' && <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c0262d]" />We couldn’t read that image. Try another photo, or fill the form in by hand.</p>}
                {status !== 'reading' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="soft" onClick={() => { const f = file; handleFile(f); }}>Read again</Button>
                    <Button size="sm" variant="soft" onClick={clearPhoto}>Use another photo</Button>
                  </div>
                )}
                {rawText && status === 'done' && (
                  <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold text-gold-strong">What we read from the photo</summary><pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-xl bg-surface p-3 text-xs text-muted">{rawText.trim() || '(nothing)'}</pre></details>
                )}
              </div>
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-sm text-muted"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-strong" />Your photo is read on your own device — it is not uploaded to us unless you choose to send it on WhatsApp.</p>
          {found > 0 && status === 'done' && <p className="sr-only">Found {found} items</p>}
        </section>

        {/* ---------- form ---------- */}
        <section aria-labelledby="form-h">
          <h2 id="form-h" className="mb-4 flex items-center gap-3 text-xl font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-inverse text-sm text-on-inverse">2</span>Check your details</h2>

          {filledCount > 0 && (
            <p className="mb-4 flex items-center gap-2 rounded-xl bg-gold-soft px-4 py-3 text-sm"><ScanLine className="h-4 w-4 shrink-0 text-gold-strong" />Highlighted fields were filled from your photo. Change anything that’s wrong.</p>
          )}

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Full name</span><input className="field" value={rx.name} onChange={(e) => setField('name', e.target.value)} autoComplete="name" placeholder="Your name" /></label>
              <label className="block"><span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">WhatsApp / phone</span><input className="field" value={rx.phone} onChange={(e) => setField('phone', e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+00 000 0000000" /></label>
            </div>

            <EyeCard title="Right eye" sub="OD" side="right" eye={rx.right} set={setEye} filled={filled} />
            <EyeCard title="Left eye" sub="OS" side="left" eye={rx.left} set={setEye} filled={filled} />

            <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Pupillary distance (PD)</h3>
                <div className="inline-flex rounded-full border border-line p-0.5 text-sm" role="group" aria-label="PD type">
                  {[['single', 'One number'], ['dual', 'Two numbers']].map(([id, l]) => <button key={id} type="button" aria-pressed={rx.pdMode === id} onClick={() => setField('pdMode', id)} className={`rounded-full px-3.5 py-1 font-semibold transition ${rx.pdMode === id ? 'bg-inverse text-on-inverse' : 'text-muted'}`}>{l}</button>)}
                </div>
              </div>
              {rx.pdMode === 'single' ? (
                <div className="max-w-[12rem]"><Sel label="PD (mm)" value={rx.pd} onChange={(v) => setField('pd', v)} options={PD_OPTIONS} filled={filled.pd} /></div>
              ) : (
                <div className="grid max-w-sm grid-cols-2 gap-3"><Sel label="Right PD" value={rx.pdR} onChange={(v) => setField('pdR', v)} options={PD_HALF_OPTIONS} filled={filled.pdR} /><Sel label="Left PD" value={rx.pdL} onChange={(v) => setField('pdL', v)} options={PD_HALF_OPTIONS} filled={filled.pdL} /></div>
              )}
              <p className="mt-3 text-xs text-muted">Not on your prescription? Leave it empty — we can measure it for you.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Lens type</span>
                <select className="field" value={rx.type} onChange={(e) => setField('type', e.target.value)}>{LENS_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="block sm:col-span-2"><span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Notes (optional)</span><textarea className="field" rows={3} value={rx.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Anything we should know — e.g. prism, date of eye test, frame you want" /></label>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <h3 className="mb-3 flex items-center gap-3 text-xl font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-inverse text-sm text-on-inverse">3</span>Save or send</h3>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit" variant="whatsapp" size="lg" className="flex-1" disabled={none}><WhatsAppIcon className="h-5 w-5" />Send on WhatsApp</Button>
                <Button variant="soft" size="lg" className="flex-1" onClick={save} disabled={none}>{saved ? <><Check className="h-5 w-5" />Saved on this device</> : 'Save for my order'}</Button>
              </div>
              {canShare && <Button variant="outline" full className="mt-3" onClick={share}><Share2 className="h-4 w-4" />Share the photo on WhatsApp</Button>}
              {file && <p className="mt-3 text-xs text-muted">WhatsApp links can’t attach pictures. After sending, attach your prescription photo in the chat{canShare ? ' — or use the share button above' : ''}.</p>}
              {none && <p className="mt-3 text-sm text-muted">Add at least one value, or upload a photo, to continue.</p>}
              {saved && (
                <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium"><CheckCircle2 className="h-5 w-5 text-[#1fa855]" />Saved. It will be offered when you choose lenses. <Link to="/glasses" className="font-bold text-gold-strong underline">Browse glasses</Link></p>
              )}
            </div>

            <p className="text-xs leading-relaxed text-muted">Automatic reading can make mistakes. Always compare every value with your original prescription. This tool does not replace an eye test or professional advice.</p>
          </form>
        </section>
      </div>
    </>
  );
}
