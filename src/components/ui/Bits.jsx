import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { img } from '../../lib/catalog';

// Product photo on a light tile (stays light in dark mode so photos look right)
export function ProductImage({ base, alt, small = false, className = '', priority = false }) {
  const [ready, setReady] = useState(false);
  const ref = useCallback((el) => { if (el?.complete && el.naturalWidth) setReady(true); }, []);
  return (
    <img
      ref={ref}
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
      src={img(base, small)}
      alt={alt}
      width={small ? 600 : 1200}
      height={small ? 450 : 900}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full object-contain transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}

// Round swatch; sunglasses show frame + lens colour split
export function Swatch({ frame, lens, size = 18, active = false, label, onClick, as: As = 'button' }) {
  const bg = lens ? `linear-gradient(135deg, ${frame} 0 50%, ${lens} 50% 100%)` : frame;
  const ring = active ? 'ring-2 ring-ink ring-offset-2 ring-offset-card' : 'ring-1 ring-black/15 hover:ring-ink/60';
  const props = As === 'button' ? { type: 'button', onClick, 'aria-label': label, 'aria-pressed': active, title: label } : { 'aria-hidden': true };
  return <As {...props} className={`relative inline-block shrink-0 rounded-full transition ${As === 'button' ? 'after:absolute after:-inset-2 after:content-[""]' : ''} ${ring}`} style={{ width: size, height: size, background: bg }} />;
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="container-x pt-5 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {it.to ? <Link to={it.to} className="hover:text-ink hover:underline">{it.label}</Link> : <span className="text-ink" aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Accordion({ items, className = '' }) {
  const [open, setOpen] = useState(0);
  return (
    <div className={`divide-y divide-line rounded-2xl border border-line bg-card ${className}`}>
      {items.map((it, i) => (
        <div key={it.q}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[0.9375rem] font-semibold hover:text-gold-strong sm:px-6 sm:py-5"
          >
            {it.q}
            <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <div className="fade-up px-5 pb-5 text-[0.9375rem] leading-relaxed text-muted sm:px-6">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}

export function PageHero({ eyebrow, title, children, image }) {
  return (
    <section className="border-b border-line bg-surface">
      <div className="container-x grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:py-16">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="heading-display text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
          <div className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{children}</div>
        </div>
        {image && <div className="hidden justify-self-end lg:block">{image}</div>}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="heading-display text-3xl sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

// Underlined link with a chevron — the reference's text-link style
export function ArrowLink({ to, href, children, className = '', ...rest }) {
  const inner = (
    <>
      <span className="border-b-2 border-gold-strong pb-0.5">{children}</span>
      <ChevronRight className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
    </>
  );
  const cls = `inline-flex min-h-11 items-center gap-2 font-semibold text-gold-strong transition hover:opacity-80 ${className}`;
  return to ? <Link to={to} className={cls} {...rest}>{inner}</Link> : <a href={href} className={cls} {...rest}>{inner}</a>;
}

// Centred section heading with an optional lead paragraph
export function CenterTitle({ children, sub, className = '' }) {
  return (
    <div className={`mx-auto mb-10 max-w-3xl text-center sm:mb-12 ${className}`}>
      <h2 className="heading-display text-[2rem] sm:text-[2.5rem]">{children}</h2>
      {sub && <p className="mt-4 text-lg leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}
