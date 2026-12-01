import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import Button from '../ui/Button';
import Price from '../ui/Price';
import { ProductImage } from '../ui/Bits';
import ContactArt from '../ContactArt';

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, removeItem, subtotal, count } = useShop();
  const closeRef = useRef(null);
  const close = () => setCartOpen(false);

  useEffect(() => {
    if (!cartOpen) return undefined;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setCartOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Your basket">
      <button type="button" aria-label="Close basket" onClick={close} className="fade-in absolute inset-0 bg-black/55" />
      <aside className="absolute inset-y-0 right-0 flex w-[min(94vw,26rem)] flex-col bg-bg shadow-2xl" style={{ animation: 'slide-in-right .3s cubic-bezier(.22,1,.36,1)' }}>
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-5">
          <h2 className="text-lg font-bold">Your basket <span className="font-normal text-muted">({count})</span></h2>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close basket" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"><X className="h-6 w-6" /></button>
        </header>

        {cart.length === 0 ? (
          <div className="grid flex-1 place-content-center justify-items-center gap-4 px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-soft text-gold-strong"><ShoppingBag className="h-7 w-7" /></span>
            <p className="text-lg font-semibold">Your basket is empty</p>
            <p className="text-sm text-muted">Find a frame you love and add it here.</p>
            <Button to="/glasses" variant="gold" onClick={close}>Shop glasses</Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5">
              {cart.map((it) => (
                <li key={it.key} className="flex gap-4 py-5">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
                    {it.image ? <ProductImage base={it.image} alt="" small /> : <ContactArt tone={it.tone} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={it.to} onClick={close} className="font-semibold leading-snug hover:text-gold-strong">{it.name}</Link>
                      <button type="button" onClick={() => removeItem(it.key)} aria-label={`Remove ${it.name}`} className="-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    {it.variant && <p className="mt-0.5 text-sm text-muted">{it.variant}</p>}
                    {it.lines?.map((l) => <p key={l} className="text-xs leading-5 text-muted">{l}</p>)}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-line">
                        <button type="button" onClick={() => setQty(it.key, it.qty - 1)} aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center hover:text-gold-strong"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">{it.qty}</span>
                        <button type="button" onClick={() => setQty(it.key, it.qty + 1)} aria-label="Increase quantity" className="grid h-8 w-8 place-items-center hover:text-gold-strong"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <Price amount={it.unit * it.qty} className="font-bold" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="shrink-0 space-y-3 border-t border-line bg-surface p-5">
              <div className="flex items-center justify-between text-base">
                <span className="font-semibold">Subtotal</span>
                <Price amount={subtotal} className="text-xl font-bold" />
              </div>
              <p className="text-xs text-muted">Order is confirmed with us on WhatsApp — no online payment needed.</p>
              <Button to="/checkout" variant="gold" size="lg" full onClick={close}>Checkout on WhatsApp</Button>
              <Button to="/cart" variant="soft" full onClick={close}>View basket</Button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
