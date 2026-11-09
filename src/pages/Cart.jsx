import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';
import Price from '../components/ui/Price';
import ContactArt from '../components/ContactArt';
import { Breadcrumbs, ProductImage } from '../components/ui/Bits';

export function CartLine({ it, editable = true }) {
  const { setQty, removeItem } = useShop();
  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <Link to={it.to} className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-white sm:h-28 sm:w-36">
        {it.image ? <ProductImage base={it.image} alt={it.name} small /> : <ContactArt tone={it.tone} />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={it.to} className="text-lg font-bold hover:text-gold-strong">{it.name}</Link>
            {it.variant && <p className="text-sm text-muted">{it.variant}</p>}
          </div>
          <Price amount={it.unit * it.qty} className="shrink-0 text-lg font-bold" />
        </div>
        {it.lines?.map((l) => <p key={l} className="mt-0.5 text-sm text-muted">{l}</p>)}
        <div className="mt-3 flex items-center justify-between">
          {editable ? (
            <>
              <div className="inline-flex items-center rounded-full border border-line">
                <button type="button" onClick={() => setQty(it.key, it.qty - 1)} aria-label="Decrease quantity" className="grid h-9 w-9 place-items-center hover:text-gold-strong"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{it.qty}</span>
                <button type="button" onClick={() => setQty(it.key, it.qty + 1)} aria-label="Increase quantity" className="grid h-9 w-9 place-items-center hover:text-gold-strong"><Plus className="h-4 w-4" /></button>
              </div>
              <button type="button" onClick={() => removeItem(it.key)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-[#c0262d]"><Trash2 className="h-4 w-4" />Remove</button>
            </>
          ) : <p className="text-sm text-muted">Qty {it.qty}</p>}
        </div>
      </div>
    </li>
  );
}

export default function Cart() {
  useTitle('Your basket');
  const { cart, subtotal, count } = useShop();
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Basket' }]} />
      <div className="container-x pb-20 pt-4">
        <h1 className="heading-display mb-8 text-4xl sm:text-5xl">Your basket</h1>
        {cart.length === 0 ? (
          <div className="grid place-items-center gap-4 rounded-3xl border border-dashed border-line bg-surface px-6 py-20 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-soft text-gold-strong"><ShoppingBag className="h-7 w-7" /></span>
            <p className="heading-display text-3xl">Your basket is empty</p>
            <div className="flex flex-wrap justify-center gap-3"><Button to="/glasses" variant="gold">Shop glasses</Button><Button to="/sunglasses" variant="outline">Shop sunglasses</Button></div>
          </div>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
            <ul className="divide-y divide-line border-y border-line">{cart.map((it) => <CartLine key={it.key} it={it} />)}</ul>
            <aside className="rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-[168px]">
              <h2 className="text-lg font-bold">Order summary</h2>
              <dl className="mt-4 space-y-2 text-[0.9375rem]">
                <div className="flex justify-between"><dt className="text-muted">Items ({count})</dt><dd><Price amount={subtotal} /></dd></div>
                <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="text-muted">Confirmed on WhatsApp</dd></div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="font-bold">Total</span><Price amount={subtotal} className="text-2xl font-bold" /></div>
              <Button to="/checkout" variant="gold" size="lg" full className="mt-5">Checkout on WhatsApp</Button>
              <Button to="/glasses" variant="soft" full className="mt-3">Continue shopping</Button>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
