import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Scroll-snap carousel: plain chevrons outside the track + dots underneath (same pattern as the reference).
export default function Carousel({ children, label, itemClass = 'w-[44%] sm:w-[31%] lg:w-[23.7%]' }) {
  const ref = useRef(null);
  const [st, setSt] = useState({ l: false, r: true, pages: 1, page: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const pages = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setSt({
      l: el.scrollLeft > 4,
      r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      pages,
      page: Math.min(pages - 1, Math.round(el.scrollLeft / el.clientWidth)),
    });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
    el?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); el?.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [update, children]);

  const goPage = (p) => ref.current?.scrollTo({ left: p * ref.current.clientWidth, behavior: 'smooth' });
  const go = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.9, behavior: 'smooth' });
  const arrow = 'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-card/95 shadow-md transition lg:grid xl:h-12 xl:w-10 xl:rounded-none xl:border-0 xl:bg-transparent xl:shadow-none';

  return (
    <div role="region" aria-label={label} aria-roledescription="carousel">
      <div className="relative">
        <button type="button" onClick={() => go(-1)} disabled={!st.l} aria-label="Previous" className={`${arrow} left-2 xl:-left-12 ${st.l ? 'text-ink hover:text-gold-strong' : 'text-line'}`}><ChevronLeft className="h-8 w-8" strokeWidth={3} /></button>
        <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-4 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:px-0">
          {(Array.isArray(children) ? children : [children]).map((c, i) => <div key={i} className={`shrink-0 snap-start ${itemClass}`}>{c}</div>)}
        </div>
        <button type="button" onClick={() => go(1)} disabled={!st.r} aria-label="Next" className={`${arrow} right-2 xl:-right-12 ${st.r ? 'text-ink hover:text-gold-strong' : 'text-line'}`}><ChevronRight className="h-8 w-8" strokeWidth={3} /></button>
      </div>
      {st.pages > 1 && (
        <div className="mt-6 flex justify-center gap-2.5" role="group" aria-label="Carousel pages">
          {Array.from({ length: st.pages }, (_, i) => (
            <button key={i} type="button" onClick={() => goPage(i)} aria-label={`Page ${i + 1}`} aria-current={i === st.page} className={`h-3 w-3 rounded-full transition ${i === st.page ? 'bg-gold-strong' : 'bg-line hover:bg-muted/50'}`} />
          ))}
        </div>
      )}
    </div>
  );
}
